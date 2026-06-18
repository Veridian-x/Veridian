export type EventType =
  | "MANUFACTURE" | "QUALITY_CHECK" | "PACKAGE" | "SHIP"
  | "RECEIVE"     | "INSPECT"       | "DELIVER" | "RECALL" | "CERTIFY";

export type ProductStatus =
  | "manufactured" | "quality_checked" | "packaged"   | "in_transit"
  | "at_warehouse" | "out_for_delivery" | "delivered"  | "recalled";

export interface GeoLocation {
  lat:         number;
  lng:         number;
  city:        string;
  country:     string;
  countryCode: string;
}

export interface SupplyEvent {
  id:             string;
  productId:      string;
  eventType:      EventType;
  timestamp:      number;
  actor?:         string;
  actorPublicKey: string;
  location:       GeoLocation;
  metadata:       Record<string, string>;
  txHash:         string;
  ledger:         number;
  verified:       boolean;
}

export interface Certification {
  id:           string;
  name:         string;
  issuer:       string;
  issuedAt:     number;
  expiresAt?:   number;
  documentHash: string;
  txHash:       string;
}

export interface Product {
  id:                    string;
  name:                  string;
  sku:                   string;
  category:              string;
  manufacturer:          string;
  manufacturerPublicKey: string;
  origin:                GeoLocation;
  createdAt:             number;
  currentStatus:         ProductStatus;
  currentLocation:       GeoLocation;
  events:                SupplyEvent[];
  certifications:        Certification[];
  metadata:              Record<string, string>;
  contractAddress?:      string;
}
