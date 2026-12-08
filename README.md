# VoltProof --- Proof-of-Flex Virtual Power Plant (VPP)

**Helios Innovation Sprint 2026 \| Track: Power in Balance**

A zero-trust, cryptographically verifiable Virtual Power Plant (VPP)
that forecasts renewable energy deficits, dispatches distributed
flexible loads (EV chargers, smart ACs, and home inverters) within owner
comfort limits, helps defend against IoT/grid cyberattacks, and settles
verified energy flexibility on-chain through ERC-20 `FlexCredit` tokens.

------------------------------------------------------------------------

## 1. Problem Statement & Solution Overview

Renewable generation from solar and wind fluctuates due to passing
clouds and changing wind conditions. This creates sudden **grid gaps**:

Grid Gap = Demand - Clean Supply

Utilities may need to cover these gaps using expensive, carbon-intensive
peaker plants because distributed residential devices cannot always be
securely coordinated and their telemetry may be difficult to verify.

**VoltProof** addresses this challenge through a five-pillar
Proof-of-Flex pipeline:

1.  **SIGN** --- Edge agents sign canonical JSON meter readings using
    **Ed25519 (PyNaCl)**.
2.  **FORECAST** --- A **LightGBM** model predicts feeder-level grid
    gaps up to 15 minutes ahead.
3.  **DISPATCH** --- A **SciPy (`linprog`, HiGHS)** linear optimizer
    selects low-disruption, trusted devices while respecting owner
    limits.
4.  **PROVE** --- Delivered flexibility is packaged into a SHA-256
    Merkle root and a Keccak-256 proof hash, recorded through
    `VoltProofRegistry.sol`, and rewarded through `FlexCredit.sol`
    (`FLEX` ERC-20 tokens).
5.  **PROTECT** --- Security mechanisms help prevent replay attacks,
    limit request rates, enforce a feeder blast-radius cap, and detect
    suspicious flexibility claims through feeder-meter cross-checks.

The flexibility calculation is:

Flexibility (kWh) = Baseline (kWh) - Actual Consumption (kWh)

------------------------------------------------------------------------

## 2. Repository Structure

``` text
voltproof/
├── dashboard/          # React frontend dashboard
├── simulator/          # Python edge-device fleet simulator and signed telemetry
├── backend/
│   ├── app/            # FastAPI server, REST APIs, WebSocket, database, orchestrator
│   ├── forecast/       # LightGBM forecasting pipeline and model
│   ├── optimizer/      # SciPy HiGHS dispatch optimizer
│   ├── security/       # Fake-flex anomaly checks and blast-radius limiter
│   └── proof/          # Flex calculation, Merkle tree, and proof generation
├── contracts/          # Hardhat and Solidity smart contracts
├── chain_client/       # Web3.py client for blockchain interaction
├── docs/               # Technical and integration documentation
└── demo_attack.py      # Standalone security and attack demonstration
```

------------------------------------------------------------------------

## 3. Technology Stack

  -----------------------------------------------------------------------
  Layer                               Technologies
  ----------------------------------- -----------------------------------
  Frontend                            React 18, TypeScript, Vite 6,
                                      Tailwind CSS v4, Zustand 5,
                                      Recharts 2, Lucide Icons

  Backend                             Python 3.11+, FastAPI, Uvicorn,
                                      SQLAlchemy 2

  Database                            SQLite

  Cryptography                        PyNaCl (Ed25519), PyCryptodome
                                      (Keccak-256 and SHA-256 utilities)

  Machine Learning                    LightGBM, Pandas, NumPy

  Optimization                        SciPy (`linprog`, HiGHS)

  Blockchain                          Solidity 0.8.24, Hardhat,
                                      OpenZeppelin Contracts v5, Web3.py
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 4. Setup & Installation

### Prerequisites

-   Node.js 18 or later
-   npm
-   Python 3.11 or later
-   pip

### Run the Frontend Demo

The dashboard includes a demo mode that can run without the backend or
blockchain services.

``` bash
cd dashboard
npm install
npm run dev
```

Open <http://localhost:5173> in your browser.

------------------------------------------------------------------------

## 5. Full-Stack Setup

The following steps describe the intended local setup for the
blockchain, backend, simulator, and dashboard. Run each service in a
separate terminal.

### Step 1: Start the Local Blockchain and Deploy Contracts

**Terminal 1 --- Start the local Hardhat node:**

``` bash
cd contracts
npm install
npx hardhat node
```

**Terminal 2 --- Deploy the contracts:**

``` bash
cd contracts
npx hardhat run scripts/deploy.ts --network localhost
```

Copy the deployed contract addresses and a local Hardhat test private
key into `chain_client/.env`, using `chain_client/.env.example` as a
template.

> Use only local development keys for this setup. Never commit private
> keys or `.env` files containing secrets.

### Step 2: Start the FastAPI Backend

**Terminal 3:**

``` bash
pip install -r backend/requirements.txt -r backend/requirements-m2.txt
cd backend
uvicorn app.asgi:app --reload --port 8000
```

-   **Swagger API documentation:** <http://127.0.0.1:8000/docs>
-   **Readiness endpoint:** `GET http://127.0.0.1:8000/v1/health/ready`

### Step 3: Run the Edge Simulator

**Terminal 4:**

``` bash
pip install -r simulator/requirements.txt
python simulator/sim/main.py
```

To run the standalone security demonstration:

``` bash
python demo_attack.py
```

### Step 4: Run the Dashboard in Live Mode

**Terminal 5:**

``` bash
cd dashboard
```

Set `VITE_DEMO_MODE=false` in the dashboard environment, then start the
development server:

``` bash
npm run dev
```

The dashboard's live mode expects the backend WebSocket service to be
available at `ws://localhost:8000/v1/ws`.

------------------------------------------------------------------------

## 6. Usage & Evaluation Walkthrough

1.  **Live Grid** --- Monitor grid demand, solar and wind generation,
    grid gap, flexible capacity, and flexibility credits.
2.  **Device Fleet** --- Inspect distributed assets such as EV chargers,
    smart ACs, and inverters, including their operating and flexibility
    states.
3.  **Security & Scenarios** --- Demonstrate scenarios such as Fake
    Flex, Botnet Burst, and Replay Attack, and observe the security
    events shown by the application.
4.  **Proofs & Settlement** --- Inspect Proof-of-Flex records, including
    flexibility calculations, Merkle roots, proof hashes, and blockchain
    transaction details when available.

------------------------------------------------------------------------

## 7. APIs & Integrations

VoltProof's backend exposes REST APIs under the `/v1` prefix and a
WebSocket endpoint at `/v1/ws`.

The API areas include:

-   Health and backend identity
-   Device registration and fleet management
-   Signed telemetry ingestion and historical readings
-   Grid-meter state
-   Dispatch commands and acknowledgements
-   Flex events
-   Proof generation and verification
-   Flex-credit balances
-   Security anomalies and quarantine management
-   Simulation and attack scenarios

For the complete endpoint list, request/response formats, WebSocket
event details, and integration status, refer to the API documentation in
the repository (if present). The interactive API specification is
available at `/docs` while the backend is running.

------------------------------------------------------------------------

## 8. Current Implementation Status

The repository contains frontend demo functionality and backend,
simulator, ML, security, and blockchain components. Their integration
status should be checked against the current branch and runtime
configuration before a live evaluation.

### Implemented Components

-   React dashboard with demo-mode visualizations
-   FastAPI backend and REST API routes
-   WebSocket event infrastructure
-   Ed25519 telemetry-signing and verification components
-   SQLite persistence
-   LightGBM forecasting component
-   SciPy-based dispatch optimization component
-   Security checks for suspicious flexibility claims and feeder
    blast-radius limits
-   Solidity smart contracts and Hardhat development setup

### Integration Work to Verify

-   Whether all backend WebSocket event types are handled by the
    dashboard
-   Whether the simulator automatically registers devices with the
    backend
-   Whether the simulator polls for and acknowledges dispatch commands
-   Whether the live dashboard is receiving backend data rather than
    demo/mock data
-   Whether blockchain settlement is configured with valid local
    contract addresses and environment variables

> **Evaluation note:** Demo mode, standalone component tests, and a
> fully integrated end-to-end system are different levels of readiness.
> Demonstrate only the flows that have been tested successfully in the
> current environment, and clearly identify any mocked or incomplete
> functionality.

------------------------------------------------------------------------

## 9. Security & Privacy Considerations

-   Telemetry authenticity is supported by Ed25519 signatures.
-   Replay protection uses device nonces.
-   Rate limiting and feeder-level dispatch caps help constrain abusive
    activity.
-   Feeder-meter cross-checks help identify implausible flexibility
    claims.
-   Raw household telemetry should remain off-chain; only the required
    proof data or hashes should be recorded on-chain.
-   Keep private keys, API tokens, and environment files out of version
    control.

------------------------------------------------------------------------

## 10. Future Scope

-   Complete simulator-to-backend device registration and command
    polling.
-   Expand dashboard handling to cover the full backend WebSocket event
    set.
-   Validate end-to-end proof generation and on-chain settlement in a
    reproducible local environment.
-   Pilot the system with campus EV chargers and controllable HVAC
    loads.
-   Explore utility interoperability through standards and interfaces
    such as IEEE 2030.5 and OpenADR.

------------------------------------------------------------------------

## 11. Team

**Team:** Crypto_Hacker\
**Project:** VoltProof --- Proof-of-Flex Virtual Power Plant\
**Event:** Helios Innovation Sprint 2026\
**Track:** Power in Balance
