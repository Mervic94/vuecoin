# Architecture rules

- Create wallets through an Auth lifecycle trigger with zero balances and conflict-safe insertion; clients must never mint balances.
- Derive VUC counter-values from the latest `token_rates` row; keep valuations separate from actual XOF balances and label USDT independently from USD.
- Fetch wallet, rate, and KYC data under user-scoped React Query keys with periodic refresh; clear cached account data on sign-out to prevent cross-account disclosure.
- Run focused domain tests with `bun run test`; tests use Bun's built-in runner without additional dependencies.