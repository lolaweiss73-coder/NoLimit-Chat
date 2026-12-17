# No Limit Chat MVP v0.1.2

Functional first version of an anonymous, Hebrew-first real-time chat product inspired by the interaction model of Catch Chat, with an original UI.

## Included
- Anonymous 18+ entry: nickname, age, gender, interested-in, region, relationship status.
- Local device profile memory (optional).
- Real-time WebSocket presence.
- Online user list with free sorting: women first, men first, age, newest, nickname.
- User search.
- Public rooms and user-created rooms.
- Private/password rooms.
- Room access filters: gender, age range, region, relationship status.
- Room chat and direct messages.
- DND mode.
- DM policy: everyone, women only, men only, nobody.
- Ignore (local/silent), block (bilateral), report.
- Responsive mobile UI with three tabs.
- PWA manifest/service worker.
- Public/private room messages are ephemeral; direct messages, inbox metadata, explicit assistant memory, room metadata, and reports are stored in SQLite.

## v0.1.2 changes (2026-12-17)

- Reconnect automatically with exponential backoff after a lost established WebSocket connection; resume the last direct conversation or public room when possible. Private rooms require a password again. Unsent drafts are isolated by conversation in browser memory (not stored across page reloads); submission to the socket does not yet guarantee server receipt.
- Only one active chat socket per identity. A superseded socket closes and does not reconnect automatically.
- Accessible personal memory management: view, explicitly add (up to 30 unique notes, 300 characters each), delete individual notes, or clear the entire AI conversation and memory. Authenticated API operations are owner-scoped. Existing command interface remains supported.
- Free-only AI requests, using the documented OpenRouter free router by default or a specified model with a `:free` suffix. Paid IDs are rejected before any provider request. A zero prompt/completion price ceiling is sent to OpenRouter, and quota errors are shown without switching to a paid model.
- Private-room passwords are stored as salted PBKDF2-HMAC-SHA256 hashes rather than plaintext. Startup migrates legacy passwords and clears the old column; existing backups may contain old plaintext and must remain private. A private room without a password hash cannot be joined.
- Invalid JSON and malformed profile selections are handled more safely. Existing tests plus new Python and simulated client regression tests cover the changes.
- No live AI credentials, public deployment, or production readiness is implied.

## Current staging baseline
This repository is the first deployable baseline for No Limit Chat. It is intentionally being put online early so v1 can be built and tested continuously rather than waiting for every v1 feature to be finished first.

## v1 roadmap already agreed
This is the historical scope list, not a list of entirely unimplemented features. Persistent DMs/inbox, unread badges, typing indicators, friend requests, and Morin already have MVP implementations; broader completion and end-to-end validation remain.
- Persistent internal inbox / offline messages, unread badges and read receipts.
- Typing indicators.
- Richer profiles and longer descriptions.
- Multiple profile photos with per-photo public/private visibility and selective reveal.
- Friend requests and persistent relationships.
- Public-room image posting.
- Rich link previews / embeds, including YouTube.
- Structured contact-card sharing (phone, WhatsApp, Telegram, email, website, etc.).
- Advanced filters, exposure worlds and visibility controls, including Kinky and Soteh as distinct self-identification worlds.
- Built-in Morin AI assistant.
- Age-banded youth-safe No Shame area with stricter capabilities, text-first design and safeguarding.
- Voice/video can be added when its moderation and storage model is ready.
- Production moderation/admin tooling, persistent accounts/verification and managed database.

v2 is reserved for user-requested enhancements and later ideas after v1 ships.

## Run
```bash
python -m uvicorn app:app --host 0.0.0.0 --port 8000
```
Then open `http://127.0.0.1:8000`.

## Production notes
Before public launch, add TLS, reverse proxy, rate limiting, abuse prevention, persistent identity/account option, moderation workflow, privacy/terms pages, backups, and a production database.

## Persistent storage and backups
Set `CHAT_DATA_DIR` to a mounted persistent directory before accepting real user data. The application stores `chat.db` and `uploads/` together there. If unset, both are stored next to the application code for local testing.

Run `python backup_data.py --data-dir /path/to/persistent-data --output /safe/offsite/backup.zip` to create a consistent SQLite snapshot and archive its photos. Backups contain private messages and images; store them securely outside the application server. To restore while the service is stopped, extract `chat.db` and `uploads/` into an empty `CHAT_DATA_DIR` and restart. Test restoration before relying on backups.

## Moderation access
Set a long random `CHAT_ADMIN_TOKEN` in the server environment. An operator can read pending reports with `GET /api/admin/reports`, mark one reviewed with `POST /api/admin/reports/{id}/review`, or ban its target identity with `POST /api/admin/reports/{id}/ban`. Send `Authorization: Bearer <token>` in each request. These actions require human review. Keep the token out of the frontend and repository. This API is a limited operator interface, not a complete moderation dashboard.

## Built-in Morin assistant
Set `OPENROUTER_API_KEY` on the server. Optionally set `MORIN_MODEL` to a currently available OpenRouter model ID ending in `:free`; the default is `openrouter/free`, which can choose different free models. Paid model IDs are rejected. Free usage is rate-limited and not guaranteed to be available. No paid fallback is configured. Use a restricted key with spending protections and check provider privacy/retention before using real conversations. Official free-model overview: https://openrouter.ai/collections/free-models.

The key stays on the server. A user's last 20 Morin messages and explicitly saved personal notes are sent to the configured provider for context; Morin chats are stored in the application database and only returned to the same identity. The API rejects missing credentials and paid model IDs. The test suite mocks provider calls and does not exercise the live provider.

Personal memory can be managed in the assistant panel without making a model call. The authenticated REST API supports `GET /api/morin/memory`, `POST /api/morin/memory` (JSON with a `note` string), and `DELETE /api/morin/memory/{note_id}`. The existing `/remember`, `/memory`, `/forget`, and `/clear` commands remain supported. This is explicit user-controlled memory, not silent analysis of users' conversations.

## Tests

```bash
python -m pip install -r requirements.txt pytest
python -m pytest -q
node --test test_client.js
```

The Node test suite runs JavaScript handlers against simulated DOM and WebSocket objects; a real-browser test remains a separate requirement.

## No Shame area
The youth text forum is disabled by default. `YOUTH_ENABLED=1` exposes `/youth` and two separate age bands (13–15 and 16–17). It has no direct messages or media endpoints. Posts containing possible contact details or grooming patterns are held for review; the admin queue is `/api/admin/youth-queue`. Contact details cannot be approved for publication. Age is self-declared and pattern checks have gaps; this is not a verified safe environment yet. Staffed moderation, abuse escalation, adversarial testing and stronger age separation are required before enabling this area for real users. The youth session is separate from the adult identity token.


## Render free deployment
- Service type: Web Service
- Runtime: Python 3
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn app:app --host 0.0.0.0 --port $PORT`
- Health check: `/api/health`
- Free Render filesystem is ephemeral. It is suitable only for disposable testing. Set `CHAT_DATA_DIR` to durable storage before real users join; otherwise accounts, messages, photos, rooms and reports can disappear on redeploy or restart.

## Deployment gate
The `/api/health` response reports whether a data directory and Morin provider have been configured. A configured directory does not prove the mounted volume survives redeploys: verify that by creating a disposable account and image, redeploying, and checking both afterward. Keep `YOUTH_ENABLED` unset until staffed moderation and stronger age safeguards have been verified. Set a strong `CHAT_ADMIN_TOKEN` and verify the reports queue before admitting users. The first public deployment should be limited to supervised testing; the code has not been audited for production use.


## One-click staging deploy
[Deploy this repository on Render](https://render.com/deploy?repo=https://github.com/lolaweiss73-coder/NoLimit-Chat)
