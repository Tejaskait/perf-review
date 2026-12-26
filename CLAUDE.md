# Project context for AI agents
Flow: client (5173) -> /api proxy -> server (5000) -> ml (5001) and MongoDB.
- client/src/App.jsx: all screens. store.js: Redux session + `api` thunk.
- server/src: index.js (boot), routes.js (auth, role rules, analytics), models.js, seed.js
- ml/app.py: /sentiment (VADER), /trend (linear regression), /skills (gaps + courses)
- test/e2e.mjs: `npm test` while `npm run dev` runs.
Rules: admin sees all; manager sees self + direct reports; employee sees self. Skill list is in models.js, App.jsx and app.py COURSES: change all three.
Before exploring, read graphify-out/GRAPH_REPORT.md. After code changes run `npm run graph`.
