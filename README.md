# AI-powered employee performance reviews
React + Redux Toolkit + Tailwind, Express + MongoDB, Flask ML service.

## Run (Node 20+, Python 3.10+)
    npm run setup
    npm run dev
Open http://localhost:5173. The first run downloads a local MongoDB (needs internet). To use your own, set MONGO_URI.
In a second terminal: `npm test` (adds test records to the database).
Reset data: stop the app and delete `server/.data`.

Demo logins, password `Password123`: admin@demo.com, manager@demo.com, employee@demo.com.

## Keep AI context with Graphify
    uv tool install graphifyy      (or: pipx install graphifyy)
    graphify claude install        # tells Claude Code to consult the graph
    graphify hook install          # rebuild after each commit (needs git init)
    npm run graph                  # rebuild now
Share the whole folder, including `graphify-out/` and `CLAUDE.md`.

## Before real use
Set JWT_SECRET, use a managed MongoDB, run Flask behind a production server, add rate limiting.
Trend forecasting is a linear fit on few points; treat it as a hint, not a judgement of anyone.
