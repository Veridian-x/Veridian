#![no_std]

mod test;

use soroban_sdk::{
    contract, contractimpl, contracttype,
    Address, Env, Map, String, Symbol, Vec,
    log,
};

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
    pub lat:     i64, // scaled ×1_000_000
    pub lng:     i64,
    pub city:    String,
    pub country: String,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct SupplyEvent {
    pub id:         u64,
    pub event_type: EventType,
    pub timestamp:  u64,
    pub actor:      Address,
    pub location:   GeoPoint,
    pub metadata:   Map<String, String>,
    pub ledger:     u32,
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct Product {
    pub product_id:   String,
    pub name:         String,
    pub sku:          String,
    pub category:     String,
    pub manufacturer: Address,
    pub origin:       GeoPoint,
    pub created_at:   u64,
    pub events:       Vec<SupplyEvent>,
    pub event_count:  u64,
    pub recalled:     bool,
}

// ─── Storage Keys ─────────────────────────────────────────────────────────────

#[contracttype]
pub enum DataKey {
    Product(String),
    ActorRole(Address),
    Admin,
}

// ─── Contract ─────────────────────────────────────────────────────────────────

#[contract]
pub struct SupplyTrackerContract;

#[contractimpl]
impl SupplyTrackerContract {

    /// Initialise the contract, setting the deployer as admin.
    pub fn init(env: Env, admin: Address) {
        admin.require_auth();
        env.storage().instance().set(&DataKey::Admin, &admin);
    }

    /// Register a new product on-chain. Only the calling address becomes the manufacturer.
    pub fn register_product(
        env:        Env,
        product_id: String,
        name:       String,
        sku:        String,
        category:   String,
        lat:        i64,
        lng:        i64,
        city:       String,
        country:    String,
    ) -> String {
        let manufacturer = env.invoker();
        manufacturer.require_auth();

        // Prevent duplicate registration
        assert!(
            !env.storage().persistent().has(&DataKey::Product(product_id.clone())),
            "product already registered"
        );

        let origin = GeoPoint { lat, lng, city, country };
        let product = Product {
            product_id:   product_id.clone(),
            name,
            sku,
            category,
            manufacturer,
            origin,
            created_at:  env.ledger().timestamp(),
            events:      Vec::new(&env),
            event_count: 0,
            recalled:    false,
        };

        env.storage().persistent().set(&DataKey::Product(product_id.clone()), &product);

        log!(&env, "Product registered: {}", product_id);
        product_id
    }

    /// Record a supply-chain event for an existing product.
    pub fn record_event(
        env:        Env,
        product_id: String,
        event_type: EventType,
        lat:        i64,
        lng:        i64,
        city:       String,
        country:    String,
        metadata:   Map<String, String>,
    ) -> u64 {
        let actor = env.invoker();
        actor.require_auth();

        let key = DataKey::Product(product_id.clone());
        let mut product: Product = env
            .storage()
            .persistent()
            .get(&key)
            .expect("product not found");

        assert!(!product.recalled, "product has been recalled");

        let event_id = product.event_count + 1;
        let event = SupplyEvent {
            id:         event_id,
            event_type: event_type.clone(),
            timestamp:  env.ledger().timestamp(),
            actor,
            location:   GeoPoint { lat, lng, city, country },
            metadata,
            ledger:     env.ledger().sequence(),
        };

        // Update recalled flag if this is a recall event
        if event_type == EventType::Recall {
            product.recalled = true;
        }

        product.events.push_back(event);
        product.event_count = event_id;

        env.storage().persistent().set(&key, &product);

        log!(&env, "Event {} recorded for product {}", event_id, product_id);
        event_id
    }

    /// Read the full product record (view function).
    pub fn get_product(env: Env, product_id: String) -> Product {
        env.storage()
            .persistent()
            .get(&DataKey::Product(product_id))
            .expect("product not found")
    }

    /// Return only the event count for a product (cheap view).
    pub fn event_count(env: Env, product_id: String) -> u64 {
        let product: Product = env
            .storage()
            .persistent()
            .get(&DataKey::Product(product_id))
            .expect("product not found");
        product.event_count
    }

    /// Returns true if the product exists and has not been recalled.
    pub fn verify_product(env: Env, product_id: String) -> bool {
        match env
            .storage()
            .persistent()
            .get::<DataKey, Product>(&DataKey::Product(product_id))
        {
            Some(p) => !p.recalled,
            None    => false,
        }
    }

    /// Assign a role symbol to an actor address (admin only).
    pub fn assign_role(env: Env, actor: Address, role: Symbol) {
        let admin: Address = env
            .storage()
            .instance()
            .get(&DataKey::Admin)
            .expect("not initialised");
        admin.require_auth();
        env.storage().instance().set(&DataKey::ActorRole(actor), &role);
    }
}
