# PairVoice Agent (Python)

Python voice mentor built with LiveKit Agents and LiveKit Inference.

See the [root README](../README.md) for full setup, environment variables, testing, and deployment instructions.

## Quick commands

```bash
uv sync --dev
uv run ruff check .
uv run ruff format --check .
uv run pytest
uv run -m livekit.agents download-files
uv run python src/agent.py dev
```

Problem definitions are generated from [`../shared/problems/`](../shared/problems/) and [`../shared/sheets/`](../shared/sheets/) via:

```bash
python ../scripts/sync_problems.py
```
