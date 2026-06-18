

# Veridian

**Tamper-proof supply chain tracking, anchored on the Stellar blockchain.**

[![Veridian CI](https://github.com/veridian-protocol/veridian/actions/workflows/ci.yml/badge.svg)](https://github.com/veridian-protocol/veridian/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e.svg)](LICENSE)
[![Stellar](https://img.shields.io/badge/Stellar-Testnet-0078D4?logo=stellar)](https://stellar.org)
[![Soroban](https://img.shields.io/badge/Soroban-Smart%20Contracts-7c3aed)](https://soroban.stellar.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?logo=typescript)](https://www.typescriptlang.org)

---

> *Veri* — from Latin *veridicus*, meaning truthful.  
> *dian* — a line that runs through everything, connecting origin to destination.  
> Together: **provable truth across the entire chain**.

---

## What is Veridian?

Veridian solves the trust and verification crisis in global supply chains. Today, a consumer buying organic coffee, a hospital receiving medicine, or an engineer installing a servo motor has no reliable way to verify what they're told — they simply trust a label.

Veridian anchors every product event — manufacture, quality check, shipment, inspection, delivery — **immutably on the Stellar blockchain** via a Soroban smart contract. Anyone with a Product ID can verify the complete, unalterable chain of custody in seconds.

**No middlemen. No trust required. Just math.**

---

## Features

| Feature | Description |
|---|---|
| **On-chain registration** | Products are registered via a Soroban contract; duplicate prevention enforced at the VM level |
| **Immutable event log** | Every custody transfer is a signed, ledger-anchored transaction — cannot be retroactively edited |
| **Recall support** | A RECALL event permanently marks a product as unsafe; `verify_product` returns false |
| **Freighter wallet** | Actors sign transactions client-side with their Stellar keypair — no private key ever touches Veridian's servers |
| **Role-based actors** | Manufacturers, carriers, warehouses, inspectors, and certifiers each operate under an assigned on-chain role |
| **Public verification** | Anyone can query a product's full history without a wallet — read-only Soroban RPC calls are free |
| **Near-zero cost** | Stellar's ~3 second finality and sub-cent fees make per-event recording economically viable at scale |
| **Open source** | MIT licensed; deploy your own instance, fork the contract, build on top of it |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Veridian Stack                                │
│                                                                         │
│  ┌──────────────────────────────────┐                                   │
│  │  FRONTEND  frontend              │  Next.js 14 · React · Tailwind    │
│  │                                  │                                   │
│  │  /          Landing page         │                                   │
│  │  /dashboard Chain stats          │                                   │
│  │  /track/:id Event timeline       │                                   │
│  │  /register  Registration form    │                                   │
│  │  /admin     Event recorder       │                                   │
│  │                                  │                                   │
│  │  Freighter wallet signing        │                                   │
│  └──────────┬───────────────────────┘                                   │
│             │ HTTP (NEXT_PUBLIC_API_URL)                                │
│  ┌──────────▼───────────────────────┐                                   │
│  │  BACKEND   backend               │  Express · TypeScript             │
│  │                                  │                                   │
│  │  routes/      Route definitions  │                                   │
│  │  controllers/ Request handlers   │                                   │
│  │  services/    Business logic     │  ← product.service                │
│  │  models/      Data shapes        │  ← event.service                 │
│  │  middleware/  Error + validation │  ← stellar.service               │
│  │                                  │                                   │
│  │  GET  /api/v1/products           │                                   │
│  │  POST /api/v1/products           │                                   │
│  │  GET  /api/v1/products/:id       │                                   │
│  │  POST /api/v1/events             │                                   │
│  │  POST /api/v1/verify             │                                   │
│  └──────────┬───────────────────────┘                                   │
│             │ Stellar SDK                                               │
│  ┌──────────▼──────────┐  ┌────────────────────────────────────────┐   │
│  │  Horizon REST API   │  │  Soroban RPC                           │   │
│  │  (accounts, txs)    │  │  (simulate + sendTransaction)          │   │
│  └─────────────────────┘  └──────────────────┬─────────────────────┘   │
│                                              │                          │
│  ┌───────────────────────────────────────────▼──────────────────────┐  │
│  │  SMART CONTRACT  contracts/supply_tracker  (Rust · Soroban WASM) │  │
│  │                                                                   │  │
│  │  register_product()   record_event()   verify_product()          │  │
│  │  get_product()        event_count()    assign_role()             │  │
│  └───────────────────────────────────────┬───────────────────────────┘  │
│                                          │                               │
│                         ┌────────────────▼────────────────┐             │
│                         │       Stellar Ledger             │             │
│                         │    (immutable · public)          │             │
│                         └──────────────────────────────────┘             │
└─────────────────────────────────────────────────────────────────────────┘
```

### Directory layout

```
veridian/
├── frontend/                         # FRONTEND — Next.js 14 (App Router)
│   ├── Dockerfile                    # Standalone production image
│   └── src/
│       ├── app/                      # Pages + error/loading boundaries
│       │   ├── page.tsx              # Landing page
│       │   ├── dashboard/            # Network stats overview (live API data)
│       │   ├── track/[productId]/    # Product chain-of-custody view
│       │   ├── register/             # Product registration
│       │   └── admin/                # Event recording (wallet required)
│       ├── components/
│       │   ├── supply-chain/         # EventTimeline, ProductCard, ChainStats
│       │   ├── ui/                   # Button, Badge, Card
│       │   └── wallet/               # Freighter connect/disconnect
│       ├── hooks/                    # useWallet (Zustand), useProduct (TanStack Query)
│       ├── lib/
│       │   ├── api/                  # Typed REST client for the backend
│       │   ├── stellar/             # Horizon + Soroban RPC + Freighter wrapper
│       │   └── soroban/              # Freighter-signed contract call wrappers
│       └── types/                    # Shared TypeScript types
│
├── backend/                          # BACKEND — Express + TypeScript
│   ├── Dockerfile                    # Multi-stage production image
│   └── src/
│       ├── index.ts                  # Server bootstrap + graceful shutdown
│       ├── app.ts                    # Express app factory (testable)
│       ├── app.test.ts               # Jest + Supertest integration tests
│       ├── config/env.ts             # Zod-validated environment config
│       ├── lib/                      # logger (pino), typed HTTP errors
│       ├── routes/                   # products, events, verify, stats
│       ├── controllers/              # Request / response handling
│       ├── services/                 # Business logic (swappable store, stellar, stats)
│       ├── models/                   # Data shape definitions
│       └── middleware/               # error handler, 404 handler
│
├── contracts/                        # SMART CONTRACTS — Rust / Soroban
│   └── supply_tracker/
│       └── src/
│           ├── lib.rs                # Contract logic (typed errors, TTL, pause)
│           └── test.rs               # Unit tests (11 cases)
│
├── packages/sdk/                     # Shared — @veridian/sdk
├── scripts/
│   ├── deploy-contracts.js           # One-command Soroban deployment
│   └── setup.js                      # Copies .env.example → .env.local
├── docker-compose.yml                # Run frontend + backend together
└── .github/workflows/ci.yml          # frontend + backend + contracts CI
```

---

## Smart Contract

The `supply_tracker` Soroban contract is the authoritative source of truth.  
It is written in Rust, compiled to WASM, and deployed on the Stellar network.

### Public interface

```rust
// One-time setup — sets the admin and unpauses the contract
fn initialize(env, admin) -> Result<(), Error>

// Register a new product — `manufacturer` authorizes and is bound as owner
fn register_product(env, manufacturer, product_id, name, sku, category, lat, lng, city, country) -> Result<String, Error>

// Append a custody event — `actor` must authenticate
fn record_event(env, actor, product_id, event_type, lat, lng, city, country, metadata) -> Result<u64, Error>

// Read-only: full product record including all events
fn get_product(env, product_id) -> Result<Product, Error>

// Read-only: number of recorded events (cheap)
fn event_count(env, product_id) -> Result<u64, Error>

// Read-only: returns false if product is unknown or recalled
fn verify_product(env, product_id) -> bool

// Read-only: whether a product exists at all (recalled or not)
fn product_exists(env, product_id) -> bool

// Admin: assign a role symbol, pause/unpause writes, transfer admin
fn assign_role(env, actor, role) -> Result<(), Error>
fn set_paused(env, paused) -> Result<(), Error>
fn set_admin(env, new_admin) -> Result<(), Error>
```

All fallible calls return a typed `Error` (e.g. `ProductAlreadyExists`, `ProductRecalled`,
`ContractPaused`). Product records have their storage TTL extended on every access so active
chains are never archived. Mutations emit contract events for off-chain indexers.

### Event types

| Event | Description |
|---|---|
| `MANUFACTURE` | Product created at origin |
| `QUALITY_CHECK` | Inspected; pass/fail in metadata |
| `PACKAGE` | Packaged for shipment |
| `SHIP` | In transit; vessel/bill-of-lading in metadata |
| `RECEIVE` | Received at destination/warehouse |
| `INSPECT` | Spot inspection at any point |
| `DELIVER` | Final delivery to end consumer |
| `RECALL` | Permanent recall — product fails `verify_product` |
| `CERTIFY` | Third-party certification attached |

---

## Getting Started

### Prerequisites

| Tool | Version | Install |
|---|---|---|
| Node.js | ≥ 20 | [nodejs.org](https://nodejs.org) |
| Rust + Cargo | stable | `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs \| sh` |
| wasm32 target | — | `rustup target add wasm32-unknown-unknown` |
| stellar-cli | latest | `cargo install --locked stellar-cli` |
| Freighter wallet | — | [freighter.app](https://freighter.app) |

### 1 — Clone & install

```bash
git clone https://github.com/veridian-protocol/veridian.git
cd veridian
npm run setup          # copies .env.example → .env.local for web + api
npm install            # installs all workspaces
```

### 2 — Configure environment

`npm run setup` generates both files from their `.env.example` templates:

```bash
# frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_STELLAR_NETWORK=testnet
NEXT_PUBLIC_SUPPLY_TRACKER_CONTRACT_ID=   # filled in after step 4

# backend/.env.local
NODE_ENV=development
PORT=4000
CORS_ORIGIN=http://localhost:3000          # comma-separated for multiple origins
STELLAR_NETWORK=testnet
SUPPLY_TRACKER_CONTRACT_ID=                 # filled in after step 4
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=120
LOG_LEVEL=info
```

The backend validates these on boot (via Zod) and refuses to start if any are malformed.

### 3 — Start the dev servers

```bash
npm run dev          # starts frontend (port 3000) + backend (port 4000) in parallel

# Or individually:
npm run dev:web      # → http://localhost:3000
npm run dev:api      # → http://localhost:4000
```

### 4 — Build & deploy the contract (optional — testnet)

```bash
# Fund a testnet account
stellar keys generate deployer --network testnet --fund

# Build the contract WASM
npm run contracts:build

# Deploy to testnet (writes contract ID to .env.local automatically)
DEPLOYER_SECRET=$(stellar keys show deployer --show-secret) \
  npm run contracts:deploy -- --network testnet

# Initialize the contract once (sets the admin account)
stellar contract invoke --id <CONTRACT_ID> --source deployer --network testnet \
  -- initialize --admin <ADMIN_PUBLIC_KEY>
```

### 5 — Run contract tests

```bash
npm run contracts:test
```

---

## Usage

### Track a product

Navigate to `/track` and enter a Product ID, or link directly:

```
https://your-deployment.com/track/PROD-A1B2C3D4E5F6
```

### Register a product (wallet required)

1. Connect your Freighter wallet (top-right)
2. Go to `/register`
3. Fill in product details and submit — Freighter prompts you to sign
4. Your product is now on-chain with a unique ID

### Record a supply event (wallet required)

Go to `/admin`, select the product ID, choose the event type, add location and metadata, and sign.

### Verify via API

```bash
curl -X POST https://your-deployment.com/api/v1/verify \
  -H "Content-Type: application/json" \
  -d '{"productId": "PROD-A1B2C3D4E5F6"}'

# → {"productId":"PROD-...","verified":true,"checkedAt":1717400000,"network":"testnet"}
```

### REST API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Liveness probe |
| `GET` | `/api/v1/products?limit=&offset=` | Paginated product list |
| `GET` | `/api/v1/products/:id` | Single product with full event history |
| `POST` | `/api/v1/products` | Register a product (indexed) |
| `POST` | `/api/v1/events` | Append a custody event |
| `POST` | `/api/v1/verify` | On-chain verification via Soroban simulation |
| `GET` | `/api/v1/stats` | Network-wide chain statistics |

---

## Deployment

Both apps ship with production Dockerfiles (the frontend uses Next.js `standalone`
output; the backend is a pruned multi-stage build). Run the whole stack with Compose:

```bash
# Build and start frontend (:3000) + backend (:4000)
STELLAR_NETWORK=testnet \
SUPPLY_TRACKER_CONTRACT_ID=<your-contract-id> \
NEXT_PUBLIC_API_URL=http://localhost:4000 \
  docker compose up --build -d
```

Or build images individually:

```bash
docker build -t veridian-backend ./backend
docker build -t veridian-frontend \
  --build-arg NEXT_PUBLIC_API_URL=https://api.example.com ./frontend
```

Production hardening already wired in:

- **Backend** — Helmet headers, CORS allow-list, gzip compression, request-rate limiting,
  request IDs, structured JSON logging (pino), Zod env validation, graceful shutdown, a
  `/health` probe, and Jest + Supertest tests.
- **Frontend** — security headers, error/loading boundaries, real API data with
  loading/empty/error states, and Freighter wallet signing (no secret keys in the browser).
- **Contract** — typed errors, an admin pause switch, storage TTL bumping, and emitted events.

> The backend's product store is in-memory by design — every read/write goes through
> `services/product.service.ts`, so swapping in PostgreSQL/Prisma only touches that one file.

---

## Contributing

Contributions are welcome. The project is in active development.

```bash
# Fork the repo, then:
git checkout -b feat/your-feature
# make your changes
npm run contracts:test          # contracts (11 tests)
npm run typecheck               # frontend + backend types
npm run lint                    # eslint
npm test                        # unit/integration tests
git push origin feat/your-feature
# open a PR
```

### Areas that need work

- [ ] PostgreSQL persistence layer (replace in-memory API store)
- [ ] QR code scanner (camera integration on `/track`)
- [ ] Map view — render custody events on a world map
- [ ] Mainnet deployment + contract upgrade path
- [ ] IPFS document attachment for certifications
- [ ] Mobile-responsive admin panel
- [ ] Multi-language support

---

## Security

All product state lives in the Soroban contract — not in Veridian's database. There is no privileged backend that can modify chain history.

- **Manufacturer binding**: the address that calls `register_product` becomes the immutable `manufacturer` field
- **Auth enforcement**: every `record_event` call requires `actor.require_auth()` — the Soroban VM validates the signature
- **No server-side secrets for user operations**: transaction signing happens in the user's Freighter wallet
- **Input validation**: all API routes validate with Zod before touching any storage

To report a security vulnerability, email `security@veridian.xyz` (private disclosure preferred).

---

## License

[MIT](LICENSE) — free to use, modify, and deploy.

---

<p align="center">
  Built on <a href="https://stellar.org">Stellar</a> · Secured by <a href="https://soroban.stellar.org">Soroban</a> · Open source forever
</p>
