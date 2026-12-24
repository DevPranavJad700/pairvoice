<div align="center">

# 🎙️ PairVoice

**A voice-first AI DSA mentor and full-stack coding studio that coaches you without spoiling the answer.**

Talk through algorithms over WebRTC while PairVoice watches your live code, highlights lines in Monaco, walks a 4-rung Socratic hint ladder, runs timed mock interviews, grades 687 verified problems across 8 languages, and tracks your long-term retention with spaced repetition.

[![Next.js 15](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![LiveKit Agents](https://img.shields.io/badge/LiveKit-Agents-00B4D8?logo=webrtc&logoColor=white)](https://docs.livekit.io/agents/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-Agent-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![Problems](https://img.shields.io/badge/Problems-687%20verified-10B981)](#curated-dsa-library)
[![Languages](https://img.shields.io/badge/Languages-8-06B6D4)](#language-execution-matrix)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B)](LICENSE)

[**Explore Features**](#features) · [**Screenshots**](#screenshots) · [**Architecture**](#architecture) · [**Run Locally**](#run-locally) · [**Testing**](#testing--verification) · [**Deploy**](#deploy)

</div>

---

<p align="center">
  <img src="docs/screenshots/home-desktop.png" alt="PairVoice landing page" width="100%" />
</p>

<div align="center">

| **687** Unique Problems | **4,981** Verified Tests | **8** Coding Languages | **60** Stress-Test Suites | **16** Test Harnesses | **12** Pattern Playbooks |
| :---: | :---: | :---: | :---: | :---: | :---: |
| NeetCode 150 · Striver A2Z · Love Babbar 450 | Canonical JS solutions tested in CI | JS · TS · Py · Java · C++ · C · C# · Rust | Large-constraint hidden stress runner | Trees, DLL, Graphs, Class Design & more | Interactive dry-run visualizer & templates |

</div>

---

## Why PairVoice?

Most coding platforms give you a blank editor and either silence or a full spoiler pasted from a chatbot. **PairVoice** sits beside you like a calm senior engineer:

- **Voice + Text mentorship** — Talk naturally over WebRTC (with interruption handling and idle check-ins), or toggle to **Text Mentor** backed by `GEMINI_API_KEY` / `OPENAI_API_KEY` with an offline `local-guided` fallback powered by server-side hints.
- **3 Mentor Modes** — Switch live between **Socratic** (questions only, code dictation strictly blocked), **Balanced** (4-rung hint ladder + optional single-line nudges), and **Pair** (collaborative coaching).
- **Hard anti-spoiler guard** — Enforced in Python state (`MentorController`), with a configurable per-problem dictation cap (`MAX_DICTATIONS_PER_PROBLEM=0` for unlimited, or a positive integer cap) and hard blocks during **Socratic** and **Mock Interview** modes.
- **Complete interview prep workflow** — Not just an editor: includes timed mock interviews with rubric scorecards, large-constraint stress tests, submission diffs, dry-run visualization, pattern playbooks, study plans, spaced repetition, streaks/heatmaps, backups, and optional cross-device sync.

---

## Screenshots

| Solve Workspace (Desktop) | Mobile Workspace |
| :---: | :---: |
| <img src="docs/screenshots/solve-desktop.png" alt="PairVoice desktop solve workspace" width="100%" /> | <img src="docs/screenshots/solve-mobile.png" alt="PairVoice mobile solve workspace" width="240" /> |

| Multi-Sheet Problem Browser | Interactive Visualizer & Pattern Playbooks |
| :---: | :---: |
| <img src="docs/screenshots/problems-desktop.png" alt="NeetCode 150, Striver A2Z, and Love Babbar 450 browser" width="100%" /> | <img src="docs/screenshots/patterns-desktop.png" alt="Interactive dry-run visualizer and pattern playbooks" width="100%" /> |

<p align="center">
  <img src="docs/screenshots/plans-desktop.png" alt="Study plans and prep tracks" width="100%" />
</p>

---

## Features

### Curated DSA Library
All three major interview sheets share one canonical catalog with synced solved status across overlaps:

| Sheet | Problems | Sections / Steps | Verified Tests | Notes |
| --- | ---: | ---: | ---: | --- |
| **NeetCode 150** | 150 | 18 sections | 731 | Complete (`shared/problems/`) |
| **Striver A2Z DSA** | 495 | 18 steps | 3,350 | 307 exclusive + 188 shared overlaps |
| **Love Babbar 450** | 588 | 15 topics | 4,296 | Every coding problem (230 exclusive + 358 shared overlaps) |
| **Combined Unique** | **687** | — | **4,981** | Verified in sync by `scripts/sync_problems.py --check` |

### Voice & Text Coaching
- **LiveKit WebRTC voice mentor** with STT keyterm hints, barge-in interruption handling, line highlighting, and ghost-text single-line suggestions (`Tab` to accept, or Accept/Dismiss controls).
- **4-rung hint ladder** tracked server-side: (1) guiding question → (2) concept/data structure → (3) plain-English pseudocode → (4) single line of ghost text.
- **Voice | Text toggle** in the Mentor panel: `/api/chat` supports Gemini (`GEMINI_API_KEY`) or any OpenAI-compatible API (`OPENAI_API_KEY` + optional `OPENAI_BASE_URL`), falling back cleanly to `local-guided` coaching from server-side `hints.generated.json` when no LLM key is set.
- **Auto-saved session summaries** written directly to per-problem Notes after voice sessions.

### Mock Interviews & Testing Studio
- **Timed Mock Interview Mode:** 20 / 30 / 45-minute countdown, 3 interviewer personas, 5 structured phases, dictation disabled, 20-point rubric scorecard, Markdown export, synced with the Python agent.
- **60 flagship stress-test suites:** Run large-constraint hidden stress tests (`Stress` button) with masked failure output and canonical reference verification.
- **Submission history & line diff:** Deduplicated snapshots (25 per problem, 500 total cap), one-click Restore, and LCS line-by-line diffs.
- **16 rich test harnesses:** `function`, `inPlace`, `listNode`, `listCycle`, `removeLoop`, `yList`, `randomList`, `reorderList`, `dll` (validates `head.prev === null` and all `prev` pointers), `treeNode`, `bstLca`, `subtree`, `treeCodec`, `graphNode`, `classDesign`, and `roundTrip` — plus 6 comparators (`exact`, `sortedArray`, `sortedRows`, `sortedGroups`, `anyOf`, `float`), console capture, and custom JSON test cases.

### Learning Tools & Analytics
- **Interactive Dry-Run Visualizer:** Step through `hashmap`, `two-pointers`, `sliding-window`, `binary-search`, `stack`, and `dp` traces with custom inputs.
- **Pattern Playbooks (`/patterns`):** 12 core algorithmic patterns with recognition signals, common traps, JS/Python templates, and starter problem links.
- **Study Plans (`/plans`):** 4 structured tracks — *14-Day Interview Sprint*, *30-Day Core Prep*, *DP & Graphs Deep Dive*, and *Design & Hard Onsite Track*.
- **Progress Dashboard (`/progress`):** Spaced repetition review queue (`1 / 3 / 7 / 30`-day intervals), daily problem pick, streaks, 16-week activity heatmap, Markdown debrief copy, and full JSON Export/Import backup (merge or replace, 5 MB cap, prototype-pollution filtering).
- **Optional Cross-Device Sync (`/api/sync`):** Passphrase-based sync (≥12 chars, SHA-256 hashed server-side) backed by local `.pairvoice-sync/` in development or Upstash/Vercel KV (`SYNC_KV_REST_URL` + `SYNC_KV_REST_TOKEN`) in production.

### Polished Workspace & Accessibility
- **4 workspace layouts:** 3 Columns, Tabbed Mentor, Code Left, and draggable/resizable Floating Mentor window.
- **Resizable split panes** (drag, double-click reset, keyboard arrows) and **foldable test panel** (`Ctrl/⌘ + J`).
- **Productivity shortcuts:** Quick switcher (`Ctrl/⌘ + K`), Focus mode (`Ctrl/⌘ + B`), Voice Mentor toggle (`Ctrl/⌘ + M`), Run tests (`Ctrl/⌘ + Enter`), shortcuts modal (`?`), stopwatch, bookmarks, font size (`A-`/`A+`), and word wrap.
- **Responsive mobile workspace:** Dedicated `Problem | Code | Mentor` tabs with zero horizontal overflow verified at `390×844`.

---

## Language Execution Matrix

| Language | In-Browser | Local Dev (`ALLOW_LOCAL_EXECUTION=true`) | Remote Sandbox (`EXECUTOR_URL`) | Auto-Graded Coverage |
| --- | :---: | :---: | :---: | --- |
| **JavaScript** | ✅ Web Worker | — | — | All 687 problems |
| **TypeScript** | ✅ Lazy transpile → Web Worker | — | — | All 687 problems |
| **Python** | ✅ Optional Pyodide (`v0.27.3`) | ✅ `python` (auto-detects `agent/.venv`) | ✅ Judge0 / Piston | Full driver + multi-node support |
| **C++** | — | ✅ `g++` (C++14) | ✅ Judge0 / Piston | Full driver + multi-node support |
| **C** | — | ✅ `gcc` | ✅ Judge0 / Piston | **352** scalar + 1-D array problems |
| **Java** | — | ✅ `javac` / `java` (if on `PATH`) | ✅ Judge0 / Piston | Generated `Main` driver |
| **C#** | — | ✅ `dotnet run` (if on `PATH`) | ✅ Judge0 / Piston | Zero-dep `_PvJson` (Mono + .NET 8) |
| **Rust** | — | ✅ `rustc` (if on `PATH`) | ✅ Judge0 / Piston | Generated `Solution` driver (`&mut` aware) |

> When `javac`, `dotnet`, or `rustc` is not installed locally, `/api/execute` returns a clear `503` message telling you how to install the SDK or configure Judge0 via `EXECUTOR_URL`. In `NODE_ENV=production`, local host execution is strictly disabled.

---

## Architecture

```mermaid
flowchart LR
    B["Browser<br/>Next.js 15 + Monaco (8 languages)"]
    W["Web Worker Runner<br/>JS / TS / Pyodide + 16 harnesses"]
    E["/api/execute<br/>Auth + Rate Limit -> Local / Judge0 / Piston"]
    C["/api/chat & /api/hints<br/>Gemini / OpenAI / local-guided"]
    S["/api/sync<br/>Passphrase Hash -> Dev File / Upstash KV"]
    T["/api/token<br/>Auth + Rate Limit + Origin"]
    R(("LiveKit Cloud<br/>WebRTC Room"))
    A["PairVoice Agent<br/>Python + MentorController"]
    I["LiveKit Inference<br/>STT · LLM · TTS"]

    B -->|JS / TS / Pyodide| W
    B -->|Python / C++ / C / Java / C# / Rust| E
    B -->|Text Mentor & Hint Ladder| C
    B -->|Optional Sync| S
    B -->|Session Token| T
    B <-->|Voice over WebRTC| R
    R <-->|Voice| A
    B -->|Streams: pairvoice.editor, pairvoice.event| R
    R -->|Streams| A
    A -->|RPC: suggest, highlight, runTests, openProblem| R
    R -->|RPC| B
    A <--> I
```

### Security Model
- `/api/token`, `/api/execute`, `/api/chat`, and `/api/sync` enforce origin allowlisting, UTF-8 byte-length payload limits, and bounded sliding-window rate limiting.
- Production **fails closed (`503`)** unless `PAIRVOICE_ACCESS_CODE` (SHA-256 `timingSafeEqual`) or explicit `PAIRVOICE_ALLOW_PUBLIC_TOKENS=true` is configured.
- `/api/sync` additionally requires `SYNC_KV_REST_URL` + `SYNC_KV_REST_TOKEN` in production (never stores plaintext passphrases).
- Browser execution runs inside a dedicated Web Worker with dangerous network and storage globals disabled.
- Server-only mentor notes and STT `keyterms` never ship in public client bundles (`hints.generated.json` strips `keyterms`; `catalog-index` and `problems.generated.json` exclude private mentor fields).

---

## Run Locally

### Prerequisites
- A [LiveKit Cloud](https://cloud.livekit.io/) project (for live voice coaching)
- [uv](https://docs.astral.sh/uv/getting-started/installation/) for the Python agent
- Node.js 24+ and [pnpm](https://pnpm.io/installation) for the web app
- *Optional:* `g++`, `gcc`, `javac`, `dotnet`, `rustc` for local native compilation

### 1. Clone & configure environment

```bash
git clone https://github.com/DevPranavJad700/pairvoice.git
cd pairvoice

cp agent/.env.example agent/.env.local
cp web/.env.example web/.env.local
```

Add `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` to **both** `.env.local` files using the same LiveKit Cloud project. Keep `AGENT_NAME=pairvoice` in `web/.env.local`.

### 2. Start the Python voice agent

```bash
cd agent
uv sync --dev
uv run -m livekit.agents download-files
uv run python src/agent.py dev
```

### 3. Start the Next.js web app

```bash
cd web
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Check readiness and configured capabilities anytime at [`GET /api/health`](http://localhost:3000/api/health).

---

## Environment Variables

All optional keys are documented in [`web/.env.example`](web/.env.example) and [`agent/.env.example`](agent/.env.example):

| Variable | File | Purpose |
| --- | --- | --- |
| `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | both | LiveKit Cloud WebRTC credentials |
| `AGENT_NAME` | both | Agent dispatch name (default `pairvoice`) |
| `MAX_DICTATIONS_PER_PROBLEM` | `agent` | Max single-line ghost-text dictations per problem (`0` = unlimited) |
| `ALLOW_LOCAL_EXECUTION` | `web` | Dev-only localhost runner for `python`/`g++`/`gcc`/`javac`/`dotnet`/`rustc` |
| `EXECUTOR_PROVIDER`, `EXECUTOR_URL`, `EXECUTOR_API_KEY`, `EXECUTOR_API_HOST` | `web` | Remote Judge0 or self-hosted Piston execution |
| `GEMINI_API_KEY` or `OPENAI_API_KEY` (+ `OPENAI_BASE_URL`, `MENTOR_TEXT_MODEL`) | `web` | Upgrades Text Mentor from `local-guided` to free-form AI |
| `SYNC_KV_REST_URL`, `SYNC_KV_REST_TOKEN` | `web` | Upstash / Vercel KV backend for cross-device sync in production |
| `PAIRVOICE_ACCESS_CODE` or `PAIRVOICE_ALLOW_PUBLIC_TOKENS` | `web` | Required auth mode in `NODE_ENV=production` |
| `ALLOWED_ORIGINS` | `web` | Comma-separated origin allowlist for API routes |

---

## Testing & Verification

```bash
# 1. Verify catalog parity (687 unique problems across all 3 sheets)
python scripts/sync_problems.py --check

# 2. Python agent: 26 pytest tests + ruff lint & format
cd agent
uv run pytest -v && uv run ruff check . && uv run ruff format --check .

# 3. Web app: typecheck, lint, format, 40 unit/security/687-solution/60-stress tests, production build
cd web
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build

# 4. LiveKit Cloud multi-turn simulations (27 scenarios across all 18 sections)
cd agent
lk agent simulate text --scenarios scenarios.yaml
```

---

## Deploy

### LiveKit Cloud (Voice Agent)
```bash
lk cloud auth
cd agent
lk agent create
```

### Vercel (Web App)
Set **Root Directory = `web`** and configure `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `AGENT_NAME=pairvoice`, `ALLOWED_ORIGINS`, and either `PAIRVOICE_ACCESS_CODE` or `PAIRVOICE_ALLOW_PUBLIC_TOKENS=true`. Optionally add `GEMINI_API_KEY`/`OPENAI_API_KEY`, `EXECUTOR_URL`, and `SYNC_KV_REST_URL`/`SYNC_KV_REST_TOKEN`.

### Docker Compose
```bash
docker compose up --build
```

---

## Project Structure

```text
.github/                       Unified CI, simulations workflow, and Dependabot
docs/screenshots/              Verified desktop and mobile UI previews
docker-compose.yml             Production container setup for agent and web
shared/
  problems/                    NeetCode 150 (18 modular JSON files)
  problems/striver/            Striver A2Z exclusive problems (20 files)
  problems/love-babbar/        Love Babbar 450 exclusive problems (14 files)
  sheets/                      Overlap mappings across all 3 sheets
scripts/
  starter_gen.py               Deterministic 8-language starter generator
  sync_problems.py             Syncs agent, web index, server catalog, and hints
  verify_solutions/            Canonical JS solutions for all 687 problems
agent/                         Python LiveKit voice agent
  src/agent.py                 Voice session, tools, and idle check-ins
  src/controller.py            SDK-free async MentorController & anti-spoiler guards
  src/state.py                 EditorState, mentor/interview modes, hint ladder
  src/problems.py              Server-side mentor notes and STT keyterms
  tests/test_agent.py          26 unit, async, mode, contract, and catalog tests
  scenarios.yaml               27 LiveKit multi-turn simulation scenarios
web/                           Next.js 15 application
  app/                         /, /problems, /patterns, /plans, /progress, /solve/[id]
  app/api/                     token, execute, chat, hints, sync, health
  components/pairvoice/        Workspace panes, editor, visualizer, interviews, progress
  hooks/usePairVoiceBridge.ts  Text streams and RPC bridge with Python agent
  lib/                         Runners, drivers, stress tests, SRS, streaks, backup, sync
  tests/pairvoice.test.mjs     40 tests (12 suites) covering all 687 problems & 60 stress suites
```

---

## Credits & License

Originated from [`hiteshchoudhary/leetcode-livekit-voice-agent`](https://github.com/hiteshchoudhary/leetcode-livekit-voice-agent) (MIT starter templates from LiveKit), substantially extended into the full multi-sheet PairVoice studio.

Released under the **MIT License** — see [`LICENSE`](LICENSE), [`agent/LICENSE`](agent/LICENSE), and [`web/LICENSE`](web/LICENSE).
