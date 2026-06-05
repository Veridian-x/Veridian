#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::{
        testutils::{Address as _, AuthorizedFunction, AuthorizedInvocation},
        Address, Env, Map, String, Symbol,
    };

    fn create_env() -> (Env, SupplyTrackerContractClient<'static>) {
        let env = Env::default();
        env.mock_all_auths();
        let contract_id = env.register_contract(None, SupplyTrackerContract);
        let client = SupplyTrackerContractClient::new(&env, &contract_id);
        (env, client)
    }

    #[test]
    fn test_register_and_retrieve_product() {
        let (env, client) = create_env();
        let admin = Address::generate(&env);
        client.init(&admin);

        let id = String::from_str(&env, "PROD-001");
        let returned_id = client.register_product(
            &id,
            &String::from_str(&env, "Test Coffee"),
            &String::from_str(&env, "SKU-001"),
            &String::from_str(&env, "Food"),
            &9_145_000_i64,
            &40_489_000_i64,
            &String::from_str(&env, "Addis Ababa"),
            &String::from_str(&env, "Ethiopia"),
        );

        assert_eq!(returned_id, id);

        let product = client.get_product(&id);
        assert_eq!(product.name, String::from_str(&env, "Test Coffee"));
        assert_eq!(product.event_count, 0);
        assert!(!product.recalled);
    }

    #[test]
    fn test_record_event_increments_count() {
        let (env, client) = create_env();
        let admin = Address::generate(&env);
        client.init(&admin);

        let id = String::from_str(&env, "PROD-002");
        client.register_product(
            &id,
            &String::from_str(&env, "Motor"),
            &String::from_str(&env, "SKU-002"),
            &String::from_str(&env, "Electronics"),
            &48_137_000_i64, &11_575_000_i64,
            &String::from_str(&env, "Munich"),
            &String::from_str(&env, "Germany"),
        );

        let meta = Map::new(&env);
        let ev_id = client.record_event(
            &id,
            &EventType::Manufacture,
            &48_137_000_i64, &11_575_000_i64,
            &String::from_str(&env, "Munich"),
            &String::from_str(&env, "Germany"),
            &meta,
        );
        assert_eq!(ev_id, 1);
        assert_eq!(client.event_count(&id), 1);
    }

    #[test]
    fn test_verify_product() {
        let (env, client) = create_env();
        let admin = Address::generate(&env);
        client.init(&admin);

        let id = String::from_str(&env, "PROD-003");
        client.register_product(
            &id,
            &String::from_str(&env, "Widget"),
            &String::from_str(&env, "SKU-003"),
            &String::from_str(&env, "Other"),
            &0_i64, &0_i64,
            &String::from_str(&env, "City"),
            &String::from_str(&env, "Country"),
        );

        assert!(client.verify_product(&id));
    }

    #[test]
    fn test_recall_invalidates_verification() {
        let (env, client) = create_env();
        let admin = Address::generate(&env);
        client.init(&admin);

        let id = String::from_str(&env, "PROD-004");
        client.register_product(
            &id,
            &String::from_str(&env, "Recalled Item"),
            &String::from_str(&env, "SKU-004"),
            &String::from_str(&env, "Other"),
            &0_i64, &0_i64,
            &String::from_str(&env, "City"),
            &String::from_str(&env, "Country"),
        );

        let meta = Map::new(&env);
        client.record_event(
            &id, &EventType::Recall,
            &0_i64, &0_i64,
            &String::from_str(&env, "City"),
            &String::from_str(&env, "Country"),
            &meta,
        );

        assert!(!client.verify_product(&id));
    }

    #[test]
    #[should_panic(expected = "product already registered")]
    fn test_duplicate_registration_panics() {
        let (env, client) = create_env();
        let admin = Address::generate(&env);
        client.init(&admin);

        let id = String::from_str(&env, "PROD-DUP");
        for _ in 0..2 {
            client.register_product(
                &id,
                &String::from_str(&env, "Dupe"),
                &String::from_str(&env, "SKU-DUP"),
                &String::from_str(&env, "Other"),
                &0_i64, &0_i64,
                &String::from_str(&env, "City"),
                &String::from_str(&env, "Country"),
            );
        }
    }
}
