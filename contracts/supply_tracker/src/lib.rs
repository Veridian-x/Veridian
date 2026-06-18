#![no_std]

//! # Veridian Supply Tracker
//!
//! A Soroban smart contract that anchors a tamper-proof chain of custody for
//! physical products on the Stellar network. Each product is registered once by
//! its manufacturer; subsequent supply-chain events (ship, inspect, deliver,
//! recall, …) are appended immutably and authenticated by the acting account.
//!
//! Design notes:
//! - All mutating calls require the caller's authorization (`require_auth`).
//! - Fallible calls return a typed [`Error`] so clients get structured failures.
//! - Product records live in persistent storage and have their TTL extended on
//!   every access so active chains are not archived.
//! - A contract-level pause switch lets the admin halt writes in an incident.

mod test;

use soroban_sdk::{
    contract, contracterror, contractimpl, contracttype, symbol_short, Address, Env, Map, String,
    Symbol, Vec,
};

// ─── TTL / storage tuning ──────────────────────────────────────────────────────
// Stellar testnet/mainnet produce a ledger roughly every 5 seconds.
const DAY_IN_LEDGERS: u32 = 17_280;
const PRODUCT_BUMP_AMOUNT: u32 = 90 * DAY_IN_LEDGERS;
const PRODUCT_LIFETIME_THRESHOLD: u32 = PRODUCT_BUMP_AMOUNT - DAY_IN_LEDGERS;
const INSTANCE_BUMP_AMOUNT: u32 = 30 * DAY_IN_LEDGERS;
const INSTANCE_LIFETIME_THRESHOLD: u32 = INSTANCE_BUMP_AMOUNT - DAY_IN_LEDGERS;

/// Upper bound on events stored per product. Soroban entries are capped at 64 KB;
/// this keeps a single product record comfortably within that limit.
const MAX_EVENTS_PER_PRODUCT: u32 = 500;

// ─── Errors ─────────────────────────────────────────────────────────────────────

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    AlreadyInitialized = 1,
    NotInitialized = 2,
    NotAuthorized = 3,
    ProductAlreadyExists = 4,
    ProductNotFound = 5,
    ProductRecalled = 6,
    EventLimitReached = 7,
    ContractPaused = 8,
}

// ─── Data Types ──────────────────────────────────────────────────────────────

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub enum EventType {
    Manufacture,
    QualityCheck,
    Package,
    Ship,
    Receive,
    Inspect,
    Deliver,
    Recall,
    Certify,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct GeoPoint {
    pub lat: i64, // scaled ×1_000_000
    pub lng: i64,
    pub city: String,
    pub country: String,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct SupplyEvent {
    pub id: u64,
    pub event_type: EventType,
    pub timestamp: u64,
    pub actor: Address,
    pub location: GeoPoint,
    pub metadata: Map<String, String>,
    pub ledger: u32,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct Product {
    pub product_id: String,
    pub name: String,
    pub sku: String,
    pub category: String,
    pub manufacturer: Address,
    pub origin: GeoPoint,
    pub created_at: u64,
    pub events: Vec<SupplyEvent>,
    pub event_count: u64,
    pub recalled: bool,
}

// ─── Storage Keys ─────────────────────────────────────────────────────────────

#[contracttype]
pub enum DataKey {
    Admin,
    Paused,
    Product(String),
    Role(Address),
}

// ─── Contract ─────────────────────────────────────────────────────────────────

#[contract]
pub struct SupplyTrackerContract;

#[contractimpl]
impl SupplyTrackerContract {
    /// Initialise the contract, setting the deployer-chosen `admin`.
    /// Can only be called once.
    pub fn initialize(env: Env, admin: Address) -> Result<(), Error> {
        if env.storage().instance().has(&DataKey::Admin) {
            return Err(Error::AlreadyInitialized);
        }
        admin.require_auth();
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::Paused, &false);
        Self::bump_instance(&env);
        env.events().publish((symbol_short!("init"),), admin);
        Ok(())
    }

    /// Register a new product on-chain. `manufacturer` must authorize the call
    /// and becomes the immutable owner of the product record.
    #[allow(clippy::too_many_arguments)]
    pub fn register_product(
        env: Env,
        manufacturer: Address,
        product_id: String,
        name: String,
        sku: String,
        category: String,
        lat: i64,
        lng: i64,
        city: String,
        country: String,
    ) -> Result<String, Error> {
        manufacturer.require_auth();
        Self::ensure_not_paused(&env)?;

        let key = DataKey::Product(product_id.clone());
        if env.storage().persistent().has(&key) {
            return Err(Error::ProductAlreadyExists);
        }

        let product = Product {
            product_id: product_id.clone(),
            name,
            sku,
            category,
            manufacturer: manufacturer.clone(),
            origin: GeoPoint { lat, lng, city, country },
            created_at: env.ledger().timestamp(),
            events: Vec::new(&env),
            event_count: 0,
            recalled: false,
        };

        env.storage().persistent().set(&key, &product);
        Self::bump_product(&env, &key);

        env.events()
            .publish((symbol_short!("register"), product_id.clone()), manufacturer);
        Ok(product_id)
    }

    /// Record a supply-chain event for an existing product. `actor` must
    /// authorize the call and is recorded as the event's signer.
    #[allow(clippy::too_many_arguments)]
    pub fn record_event(
        env: Env,
        actor: Address,
        product_id: String,
        event_type: EventType,
        lat: i64,
        lng: i64,
        city: String,
        country: String,
        metadata: Map<String, String>,
    ) -> Result<u64, Error> {
        actor.require_auth();
        Self::ensure_not_paused(&env)?;

        let key = DataKey::Product(product_id.clone());
        let mut product = Self::load_product(&env, &key)?;

        if product.recalled {
            return Err(Error::ProductRecalled);
        }
        if product.event_count >= MAX_EVENTS_PER_PRODUCT as u64 {
            return Err(Error::EventLimitReached);
        }

        let event_id = product.event_count + 1;
        let event = SupplyEvent {
            id: event_id,
            event_type: event_type.clone(),
            timestamp: env.ledger().timestamp(),
            actor: actor.clone(),
            location: GeoPoint { lat, lng, city, country },
            metadata,
            ledger: env.ledger().sequence(),
        };

        if event_type == EventType::Recall {
            product.recalled = true;
        }

        product.events.push_back(event);
        product.event_count = event_id;

        env.storage().persistent().set(&key, &product);
        Self::bump_product(&env, &key);

        env.events()
            .publish((symbol_short!("event"), product_id, actor), event_id);
        Ok(event_id)
    }

    /// Read the full product record (view).
    pub fn get_product(env: Env, product_id: String) -> Result<Product, Error> {
        let key = DataKey::Product(product_id);
        let product = Self::load_product(&env, &key)?;
        Self::bump_product(&env, &key);
        Ok(product)
    }

    /// Return only the event count for a product (cheap view).
    pub fn event_count(env: Env, product_id: String) -> Result<u64, Error> {
        Ok(Self::load_product(&env, &DataKey::Product(product_id))?.event_count)
    }

    /// Returns true if the product exists and has not been recalled.
    pub fn verify_product(env: Env, product_id: String) -> bool {
        match env
            .storage()
            .persistent()
            .get::<DataKey, Product>(&DataKey::Product(product_id))
        {
            Some(p) => !p.recalled,
            None => false,
        }
    }

    /// Returns true if a product exists on-chain (recalled or not).
    pub fn product_exists(env: Env, product_id: String) -> bool {
        env.storage().persistent().has(&DataKey::Product(product_id))
    }

    // ─── Admin / access control ───────────────────────────────────────────────

    /// Assign an informational role symbol to an actor address (admin only).
    pub fn assign_role(env: Env, actor: Address, role: Symbol) -> Result<(), Error> {
        Self::require_admin(&env)?;
        env.storage().persistent().set(&DataKey::Role(actor.clone()), &role);
        env.events().publish((symbol_short!("role"), actor), role);
        Ok(())
    }

    /// Read an actor's assigned role, if any.
    pub fn get_role(env: Env, actor: Address) -> Option<Symbol> {
        env.storage().persistent().get(&DataKey::Role(actor))
    }

    /// Pause or unpause all mutating operations (admin only).
    pub fn set_paused(env: Env, paused: bool) -> Result<(), Error> {
        Self::require_admin(&env)?;
        env.storage().instance().set(&DataKey::Paused, &paused);
        Self::bump_instance(&env);
        env.events().publish((symbol_short!("paused"),), paused);
        Ok(())
    }

    /// Returns whether the contract is currently paused.
    pub fn is_paused(env: Env) -> bool {
        env.storage().instance().get(&DataKey::Paused).unwrap_or(false)
    }

    /// Transfer admin rights to a new address (current admin only).
    pub fn set_admin(env: Env, new_admin: Address) -> Result<(), Error> {
        Self::require_admin(&env)?;
        env.storage().instance().set(&DataKey::Admin, &new_admin);
        Self::bump_instance(&env);
        env.events().publish((symbol_short!("set_admin"),), new_admin);
        Ok(())
    }

    /// Read the current admin address.
    pub fn get_admin(env: Env) -> Result<Address, Error> {
        env.storage()
            .instance()
            .get(&DataKey::Admin)
            .ok_or(Error::NotInitialized)
    }

    // ─── Internal helpers ─────────────────────────────────────────────────────

    fn require_admin(env: &Env) -> Result<(), Error> {
        let admin: Address = env
            .storage()
            .instance()
            .get(&DataKey::Admin)
            .ok_or(Error::NotInitialized)?;
        admin.require_auth();
        Ok(())
    }

    fn ensure_not_paused(env: &Env) -> Result<(), Error> {
        let paused: bool = env.storage().instance().get(&DataKey::Paused).unwrap_or(false);
        if paused {
            return Err(Error::ContractPaused);
        }
        Ok(())
    }

    fn load_product(env: &Env, key: &DataKey) -> Result<Product, Error> {
        env.storage().persistent().get(key).ok_or(Error::ProductNotFound)
    }

    fn bump_product(env: &Env, key: &DataKey) {
        env.storage()
            .persistent()
            .extend_ttl(key, PRODUCT_LIFETIME_THRESHOLD, PRODUCT_BUMP_AMOUNT);
    }

    fn bump_instance(env: &Env) {
        env.storage()
            .instance()
            .extend_ttl(INSTANCE_LIFETIME_THRESHOLD, INSTANCE_BUMP_AMOUNT);
    }
}
