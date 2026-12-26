# Graph Report - perf-review  (2026-12-26)

## Corpus Check
- 18 files · ~3,208 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 123 nodes · 174 edges · 10 communities (8 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- client/package.json
- routes.js
- App.jsx
- server/package.json
- package.json
- app.py
- e2e.mjs
- AI-powered employee performance reviews
- AGENTS.md
- CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `Dashboard()` - 6 edges
2. `api` - 5 edges
3. `scripts` - 5 edges
4. `react-redux` - 4 edges
5. `ReviewForm()` - 4 edges
6. `App()` - 4 edges
7. `sentiment()` - 4 edges
8. `bcryptjs` - 4 edges
9. `express` - 4 edges
10. `mongoose` - 4 edges

## Surprising Connections (you probably didn't know these)
- `Login()` --calls--> `api`  [EXTRACTED]
  client/src/App.jsx → client/src/store.js
- `ReviewForm()` --calls--> `api`  [EXTRACTED]
  client/src/App.jsx → client/src/store.js
- `Dashboard()` --calls--> `api`  [EXTRACTED]
  client/src/App.jsx → client/src/store.js
- `seed()` --calls--> `ml()`  [EXTRACTED]
  server/src/seed.js → server/src/routes.js

## Import Cycles
- None detected.

## Communities (10 total, 2 thin omitted)

### Community 0 - "client/package.json"
Cohesion: 0.12
Nodes (22): dependencies, react@^18.3.1, react-dom@^18.3.1, @reduxjs/toolkit@^2.3.0, devDependencies, tailwindcss@^4.0.0, @tailwindcss/vite@^4.0.0, vite@^6.0.0 (+14 more)

### Community 1 - "routes.js"
Cohesion: 0.16
Nodes (12): app, Review, scores, SKILLS, User, access(), auth(), fail() (+4 more)

### Community 2 - "App.jsx"
Cohesion: 0.17
Nodes (15): react-redux@^9.1.2, App(), Dashboard(), Login(), nice(), ReviewForm(), SKILLS, tone (+7 more)

### Community 3 - "server/package.json"
Cohesion: 0.15
Nodes (16): bcryptjs, express, jsonwebtoken, mongodb-memory-server, mongoose, dependencies, bcryptjs@^2.4.3, express@^5.0.1 (+8 more)

### Community 4 - "package.json"
Cohesion: 0.18
Nodes (11): devDependencies, concurrently@^9.1.0, name, private, scripts, dev, graph, setup (+3 more)

### Community 5 - "app.py"
Cohesion: 0.25
Nodes (4): label(), sentiment(), skills(), trend()

### Community 6 - "e2e.mjs"
Cohesion: 0.29
Nodes (5): [a, m, e], body, call(), login(), skills

### Community 7 - "AI-powered employee performance reviews"
Cohesion: 0.40
Nodes (4): AI-powered employee performance reviews, Before real use, Keep AI context with Graphify, Run (Node 20+, Python 3.10+)

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-redux` connect `App.jsx` to `client/package.json`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `client/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11594202898550725 - nodes in this community are weakly interconnected._
- **Why does `react` connect `client/package.json` to `App.jsx`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Why does `@reduxjs/toolkit` connect `client/package.json` to `App.jsx`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._