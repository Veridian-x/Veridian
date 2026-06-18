#![cfg(test)]

use crate::{Error, EventType, SupplyTrackerContract, SupplyTrackerContractClient};
use soroban_sdk::{
    symbol_short,
    testutils::Address as _,
    Address, Env, Map, String,
};

fn setup() -> (Env, SupplyTrackerContractClient<'static>, Address) {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register_contract(None, SupplyTrackerContract);
    let client = SupplyTrackerContractClient::new(&env, &contract_id);
    let admin = Address::generate(&env);
    client.initialize(&admin);
    (env, client, admin)
}

fn register_sample(env: &Env, client: &SupplyTrackerContractClient, id: &String) -> Address {
    let manufacturer = Address::generate(env);
    client.register_product(
        &manufacturer,
        id,
        &String::from_str(env, "Test Coffee"),
        &String::from_str(env, "SKU-001"),
        &String::from_str(env, "Food"),
        &9_145_000_i64,
        &40_489_000_i64,
        &String::from_str(env, "Addis Ababa"),
        &String::from_str(env, "Ethiopia"),
    );
    manufacturer
}

#[test]
fn test_register_and_retrieve_product() {
    let (env, client, _admin) = setup();
    let id = String::from_str(&env, "PROD-001");
    register_sample(&env, &client, &id);

    let product = client.get_product(&id);
    assert_eq!(product.name, String::from_str(&env, "Test Coffee"));
    assert_eq!(product.event_count, 0);
    assert!(!product.recalled);
    assert!(client.product_exists(&id));
}

#[test]
fn test_record_event_increments_count() {
    let (env, client, _admin) = setup();
    let id = String::from_str(&env, "PROD-002");
    register_sample(&env, &client, &id);

    let actor = Address::generate(&env);
    let meta = Map::new(&env);
    let ev_id = client.record_event(
        &actor,
        &id,
        &EventType::Ship,
        &48_137_000_i64,
        &11_575_000_i64,
        &String::from_str(&env, "Munich"),
        &String::from_str(&env, "Germany"),
        &meta,
    );
    assert_eq!(ev_id, 1);
    assert_eq!(client.event_count(&id), 1);

    let product = client.get_product(&id);
    assert_eq!(product.events.len(), 1);
    assert_eq!(product.events.get(0).unwrap().actor, actor);
}

#[test]
fn test_verify_product() {
    let (env, client, _admin) = setup();
    let id = String::from_str(&env, "PROD-003");
    register_sample(&env, &client, &id);
    assert!(client.verify_product(&id));
}

#[test]
fn test_verify_unknown_product_is_false() {
    let (env, client, _admin) = setup();
    assert!(!client.verify_product(&String::from_str(&env, "DOES-NOT-EXIST")));
}

#[test]
fn test_recall_invalidates_verification() {
    let (env, client, _admin) = setup();
    let id = String::from_str(&env, "PROD-004");
    register_sample(&env, &client, &id);

    let actor = Address::generate(&env);
    let meta = Map::new(&env);
    client.record_event(
        &actor,
        &id,
        &EventType::Recall,
        &0_i64,
        &0_i64,
        &String::from_str(&env, "City"),
        &String::from_str(&env, "Country"),
        &meta,
    );

    assert!(!client.verify_product(&id));
}

#[test]
fn test_event_after_recall_fails() {
    let (env, client, _admin) = setup();
    let id = String::from_str(&env, "PROD-005");
    register_sample(&env, &client, &id);

    let actor = Address::generate(&env);
    let meta = Map::new(&env);
    client.record_event(
        &actor, &id, &EventType::Recall, &0, &0,
        &String::from_str(&env, "City"), &String::from_str(&env, "Country"), &meta,
    );

    let res = client.try_record_event(
        &actor, &id, &EventType::Ship, &0, &0,
        &String::from_str(&env, "City"), &String::from_str(&env, "Country"), &meta,
    );
    assert_eq!(res, Err(Ok(Error::ProductRecalled)));
}

#[test]
fn test_duplicate_registration_fails() {
    let (env, client, _admin) = setup();
    let id = String::from_str(&env, "PROD-DUP");
    register_sample(&env, &client, &id);

    let manufacturer = Address::generate(&env);
    let res = client.try_register_product(
        &manufacturer, &id,
        &String::from_str(&env, "Dupe"),
        &String::from_str(&env, "SKU-DUP"),
        &String::from_str(&env, "Other"),
        &0, &0,
        &String::from_str(&env, "City"),
        &String::from_str(&env, "Country"),
    );
    assert_eq!(res, Err(Ok(Error::ProductAlreadyExists)));
}

#[test]
fn test_event_on_unknown_product_fails() {
    let (env, client, _admin) = setup();
    let actor = Address::generate(&env);
    let meta = Map::new(&env);
    let res = client.try_record_event(
        &actor,
        &String::from_str(&env, "GHOST"),
        &EventType::Ship,
        &0, &0,
        &String::from_str(&env, "City"),
        &String::from_str(&env, "Country"),
        &meta,
    );
    assert_eq!(res, Err(Ok(Error::ProductNotFound)));
}

#[test]
fn test_double_initialize_fails() {
    let (env, client, _admin) = setup();
    let other = Address::generate(&env);
    let res = client.try_initialize(&other);
    assert_eq!(res, Err(Ok(Error::AlreadyInitialized)));
}

#[test]
fn test_pause_blocks_writes() {
    let (env, client, _admin) = setup();
    client.set_paused(&true);
    assert!(client.is_paused());

    let manufacturer = Address::generate(&env);
    let res = client.try_register_product(
        &manufacturer,
        &String::from_str(&env, "PROD-PAUSE"),
        &String::from_str(&env, "X"),
        &String::from_str(&env, "X"),
        &String::from_str(&env, "X"),
        &0, &0,
        &String::from_str(&env, "City"),
        &String::from_str(&env, "Country"),
    );
    assert_eq!(res, Err(Ok(Error::ContractPaused)));

    client.set_paused(&false);
    assert!(!client.is_paused());
}

#[test]
fn test_roles_and_admin_transfer() {
    let (env, client, admin) = setup();
    let actor = Address::generate(&env);
    client.assign_role(&actor, &symbol_short!("carrier"));
    assert_eq!(client.get_role(&actor), Some(symbol_short!("carrier")));

    assert_eq!(client.get_admin(), admin);
    let new_admin = Address::generate(&env);
    client.set_admin(&new_admin);
    assert_eq!(client.get_admin(), new_admin);
}
