# PairVoice Web (Next.js)

Browser workspace (Monaco editor, Web Worker test runner, LiveKit voice bridge) for PairVoice.

See the [root README](../README.md) for full setup, environment variables, and deployment instructions.

## Quick commands

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test
pnpm build
pnpm dev
```

Public problem statements and tests are generated from [`../shared/problems/`](../shared/problems/) and [`../shared/sheets/`](../shared/sheets/) via:

```bash
python ../scripts/sync_problems.py
```
