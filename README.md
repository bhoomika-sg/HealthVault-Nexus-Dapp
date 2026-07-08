# HealthVault Nexus

HealthVault Nexus is a full-stack blockchain healthcare DApp for local development and mini-project demos. It combines a Solidity contract on Hardhat, a Node/Express integration layer for IPFS/Web3.Storage uploads, and a React + Vite dashboard with RainbowKit wallet access.

## Stack

- Frontend: React, Vite, Tailwind CSS, RainbowKit, Wagmi, React Query
- Smart contracts: Solidity, Hardhat
- Backend: Node.js, Express, Axios, Multer
- Storage: Web3.Storage compatible upload flow with IPFS CID handling
- Networks: Hardhat localhost by default, Polygon Amoy ready

## Project Structure

```text
healthvault-nexus/
├── contracts/
├── scripts/
├── backend/
├── frontend/
├── .env.example
└── README.md
```

## Smart Contract Features

- Role management for Member, Practitioner, and System Controller
- Practitioner registration and approval workflow
- Health Archive metadata storage with IPFS CID references
- Access request, grant, deny, and revoke logic
- Trace Ledger audit logging for key actions
- Participant snapshots for dashboard reads

## Local Setup

1. Copy `.env.example` to `.env` in the project root and fill in any optional keys you want to use.
2. Install dependencies:

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

3. Start a local Hardhat chain from the project root:

```bash
npm run node
```

4. In a second terminal, compile and deploy the contract:

```bash
npm run compile
npm run deploy:localhost
```

5. Seed demo members, practitioners, and Health Archives:

```bash
npm run seed:localhost
```

6. Start the backend API:

```bash
cd backend
npm run dev
```

7. Start the frontend:

```bash
cd frontend
npm run dev
```

8. Import a Hardhat test account into MetaMask and connect through the UI at `http://localhost:5173`.

## Contract Sync Flow

`scripts/deploy.js` writes deployment metadata into:

- `frontend/src/lib/contracts/healthvault-nexus.json`
- `backend/src/data/contracts/healthvault-nexus.json`

If you only need to refresh the ABI after recompiling, run:

```bash
npm run sync:contracts
```

## Demo Accounts

Use the default Hardhat accounts after running `npx hardhat node`.

- Deployer/System Controller: first account
- Demo Member 1: second account
- Demo Member 2: third account
- Demo Practitioner 1: fourth account
- Demo Practitioner 2: fifth account

The seed script registers:

- `Aisha Raman` and `Neel Kapoor` as demo members
- `Dr. Ira Sen` and `Dr. Rohan Mehta` as approved practitioners
- Sample Health Archives and Trace Ledger activity

## Backend API

Base URL: `http://localhost:4000/api`

- `GET /status` health check
- `GET /contract` contract deployment catalog
- `GET /participants` demo participant registry
- `GET /archives?wallet=<address>` demo archive lookup
- `GET /trace-ledger/:wallet` demo audit trail
- `POST /upload` upload a file to Web3.Storage or return a mock CID when no token is configured

## Frontend Notes

- Branding and labels use the requested product language:
  - HealthVault Nexus
  - Health Archive
  - Member
  - Practitioner
  - System Controller
  - Trace Ledger
- The UI supports wallet onboarding, member archive uploads, practitioner access requests, and controller approvals.
- The dashboard is optimized for local presentation flow even before live contract deployment data is present.

## Polygon Amoy Deployment

1. Set `PRIVATE_KEY` and `POLYGON_AMOY_RPC_URL` in `.env`.
2. Deploy:

```bash
npm run deploy:amoy
```

3. Update `VITE_CHAIN_MODE` and ensure your wallet is connected to Polygon Amoy.

## Important Integration Notes

- The deployer wallet becomes the first System Controller automatically in the contract constructor.
- The backend upload service uses a mock CID when `WEB3_STORAGE_TOKEN` is not configured, which keeps demos running locally.
- The frontend reads from the backend for demo data and falls back to direct on-chain reads when a deployed ABI/address is available.

## Suggested Demo Flow

1. Connect the deployer wallet and open the System Controller dashboard.
2. Connect a member wallet and review seeded Health Archives.
3. Connect a practitioner wallet and request access or upload a new archive after approval.
4. Return to the member wallet to grant or revoke access and inspect the Trace Ledger.
