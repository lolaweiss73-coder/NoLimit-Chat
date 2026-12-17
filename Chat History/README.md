# Chat History

This directory records development checkpoints. Full conversations and sensitive attachments are retained privately rather than published to this public repository. Do not put credentials or personal user data in Git history.

## 2026-12-17 — status checkpoint

- Audited development branch: `learning-chat-mvp`, pre-documentation commit `502d384ccd570032d40c614db01cb0d2dc654481`; 5 commits ahead of `main`.
- Documented baseline: MVP 0.1.1, FastAPI, SQLite, WebSocket chat, direct messages, rooms, profile photos, friend requests, reporting, and optional OpenRouter assistant with per-identity history and explicit memory commands.
- [Last CI run](https://github.com/lolaweiss73-coder/NoLimit-Chat/actions/runs/46248155703) passed on 2026-11-29. Live AI provider not tested by CI. No fresh code tests were run as part of this status review.
- Railway staging project exists, but currently has no service or deployment.
- Next: separate reusable chat core and site-specific configuration; enforce site and user isolation; verify an available free model and provider limits; test live provider, persistent storage, and access controls before staging deployment.
- No application code or deployment settings were changed by this review. This index begins on 2026-12-17; it does not represent a complete historical transcript.
