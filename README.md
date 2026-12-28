# WalletX

A small Next.js demo wallet app that shows sample transactions with search/filtering, a simulated Grover search visualization, and a hash-chained ledger integrity demo.

## Features

- **Transaction wallet UI** — browse, search, and filter 100 sample transactions (category, type, amount/date range, sort).
- **Grover search demo** — simulated 7-qubit (128-slot) Grover search showing probability amplification for a selected transaction.
- **Hash-chain ledger demo** — SHA-256 chained transaction records; verify integrity, tamper with an entry, rebuild, or reset.

## Tech stack

- [Next.js](https://nextjs.org/) 16 (App Router)
- React 19 + TypeScript
- Tailwind CSS v4

## Getting started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `pnpm dev` — start the dev server
- `pnpm build` — create a production build
- `pnpm start` — run the production server
- `pnpm typecheck` — run TypeScript checks

## Notes

All names, amounts, and references are sample data for demo purposes only.
