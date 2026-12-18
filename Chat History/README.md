# Chat History

This directory records development checkpoints. Full conversations and sensitive attachments are retained privately rather than published to this public repository. Do not put credentials or personal user data in Git history.

## 2026-12-17 — status checkpoint

- Audited development branch: `learning-chat-mvp`, pre-documentation commit `502d384ccd570032d40c614db01cb0d2dc654481`; 5 commits ahead of `main`.
- Documented baseline: MVP 0.1.1, FastAPI, SQLite, WebSocket chat, direct messages, rooms, profile photos, friend requests, reporting, and optional OpenRouter assistant with per-identity history and explicit memory commands.
- [Last CI run](https://github.com/lolaweiss73-coder/NoLimit-Chat/actions/runs/46248155703) passed on 2026-11-29. Live AI provider not tested by CI. No fresh code tests were run as part of this status review.
- Railway staging project exists, but currently has no service or deployment.
- Next: continue developing the existing standalone chat application as a reusable service with site-specific integration/configuration. Enforce site and user data isolation; verify an available free model and provider limits; test live provider, persistent storage, and access controls before staging deployment.
- No application code or deployment settings were changed by this review. This index begins on 2026-12-17; it does not represent a complete historical transcript.

### Scope clarification (2026-12-17)
The social network has not been built yet and is not connected to the chat. There is nothing to separate or extract from it. NoLimit Chat is already the standalone project; develop it directly for eventual integration into multiple websites, including the future NoLimit social network and Yedid Nefesh. No social-network refactor is required. This clarification supersedes any earlier proposed separation step.

## 2026-12-17 — v0.1.2 development checkpoint
[Development checkpoint and prioritized backlog](2026-12-17-0.1.2.html). The existing standalone chat was improved directly: reconnect and per-conversation drafts, explicit personal-memory management, free-only AI routing, private-room password migration and validation. The baseline passed 18 Python tests and the updated code passed 24 Python and 3 simulated client tests. A real browser could not be launched in the environment; live AI and deployment remain unverified. No charges were created.

## 2026-12-17 — live AI verification
[Live provider checkpoint](2026-12-17-live-ai-test.html). OpenRouter key validated with zero spending limit; no free Mistral model found in the live model list. Real request through the local v0.1.2 chat with `openrouter/free` returned HTTP 200 and a Hebrew reply; two history messages persisted in a temporary test database. Railway staging service created and environment variables configured (secret excluded); source attachment rejected and no deployment was created.

## 2026-12-18 — staging deployment
[Deployment checkpoint and live verification](2026-12-18-staging-deployment.html). Deployed v0.1.2 via a pinned public source archive and Python Docker image without GitHub account linking. Railway deployment SUCCESS; HTTPS, WebSocket, live free AI Hebrew response and two-message history verified. Trial billing $0 at check. Storage is ephemeral, no GitHub push autodeploy, and real-device UI testing remains outstanding.
