import request from "supertest";
import { createApp } from "./app";
import * as ProductService from "./services/product.service";

const app = createApp();

const sampleProduct = {
  id: "PROD-TEST-0001",
  name: "Test Coffee",
  sku: "SKU-TEST",
  category: "Food & Beverage",
  manufacturer: "Test Farms",
  manufacturerPublicKey: "",
  origin: { lat: 9.145, lng: 40.489, city: "Addis Ababa", country: "Ethiopia", countryCode: "ET" },
  currentLocation: { lat: 9.145, lng: 40.489, city: "Addis Ababa", country: "Ethiopia", countryCode: "ET" },
  metadata: {},
  createdAt: Math.floor(Date.now() / 1000),
};

beforeEach(() => ProductService._clear());

describe("health", () => {
  it("returns ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});

describe("products", () => {
  it("rejects invalid payloads with 422", async () => {
    const res = await request(app).post("/api/v1/products").send({ name: "x" });
    expect(res.status).toBe(422);
    expect(res.body.error).toBe("Validation failed");
  });

  it("creates and lists a product", async () => {
    const create = await request(app).post("/api/v1/products").send(sampleProduct);
    expect(create.status).toBe(201);
    expect(create.body.id).toBe(sampleProduct.id);

    const list = await request(app).get("/api/v1/products");
    expect(list.status).toBe(200);
    expect(list.body.total).toBe(1);
    expect(list.body.items).toHaveLength(1);
  });

  it("rejects duplicate registration with 409", async () => {
    await request(app).post("/api/v1/products").send(sampleProduct);
    const dup = await request(app).post("/api/v1/products").send(sampleProduct);
    expect(dup.status).toBe(409);
  });

  it("returns 404 for unknown product", async () => {
    const res = await request(app).get("/api/v1/products/NOPE");
    expect(res.status).toBe(404);
  });
});

describe("events", () => {
  it("appends an event and updates product status", async () => {
    await request(app).post("/api/v1/products").send(sampleProduct);

    const res = await request(app)
      .post("/api/v1/events")
      .send({
        productId: sampleProduct.id,
        eventType: "SHIP",
        actorPublicKey: "G".padEnd(56, "A"),
        location: { lat: 1, lng: 2, city: "Djibouti", country: "Djibouti", countryCode: "DJ" },
      });
    expect(res.status).toBe(201);
    expect(res.body.eventType).toBe("SHIP");

    const product = await request(app).get(`/api/v1/products/${sampleProduct.id}`);
    expect(product.body.currentStatus).toBe("in_transit");
    expect(product.body.events).toHaveLength(1);
  });
});

describe("unknown routes", () => {
  it("returns 404 json", async () => {
    const res = await request(app).get("/api/v1/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.error).toContain("Route not found");
  });
});
