# Graph Report - .  (2026-06-22)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 307 nodes · 472 edges · 27 communities (19 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7dcbc14c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]

## God Nodes (most connected - your core abstractions)
1. `api` - 21 edges
2. `fmtFull()` - 19 edges
3. `fmt()` - 15 edges
4. `verifyToken()` - 13 edges
5. `useAuth()` - 8 edges
6. `fmtNum()` - 6 edges
7. `parseAbstractSheet()` - 5 edges
8. `scripts` - 5 edges
9. `AnalyticsPage()` - 4 edges
10. `CreateRABill()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `CreateRABill()` --calls--> `fmt()`  [INFERRED]
  frontend/src/pages/CreateRABill.jsx → frontend/src/components/KPICard.jsx
- `CustomTooltip()` --calls--> `fmtFull()`  [EXTRACTED]
  frontend/src/pages/ProjectDashboard.jsx → frontend/src/components/KPICard.jsx
- `Sidebar()` --calls--> `useAuth()`  [EXTRACTED]
  frontend/src/components/Sidebar.jsx → frontend/src/App.jsx
- `Dashboard()` --calls--> `useAuth()`  [EXTRACTED]
  frontend/src/pages/Dashboard.jsx → frontend/src/App.jsx
- `LoginPage()` --calls--> `useAuth()`  [EXTRACTED]
  frontend/src/pages/LoginPage.jsx → frontend/src/App.jsx

## Import Cycles
- None detected.

## Communities (27 total, 8 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.08
Nodes (43): api, BOQTable(), STATUS_CLASS, fmt(), fmtFull(), fmtNum(), KPICard(), OrganizationModal() (+35 more)

### Community 1 - "Community 1"
Cohesion: 0.08
Nodes (24): db, excelParser, express, importPipeline, multer, path, router, storage (+16 more)

### Community 2 - "Community 2"
Cohesion: 0.06
Nodes (27): db, adminRoutes, analyticsRoutes, app, authRoutes, boqRoutes, budgetRoutes, contractRoutes (+19 more)

### Community 3 - "Community 3"
Cohesion: 0.07
Nodes (26): dependencies, axios, lucide-react, react, react-dom, react-router-dom, recharts, devDependencies (+18 more)

### Community 4 - "Community 4"
Cohesion: 0.10
Nodes (20): dependencies, bcryptjs, cors, dotenv, exceljs, express, jsonwebtoken, multer (+12 more)

### Community 5 - "Community 5"
Cohesion: 0.12
Nodes (14): analyticsEngine, db, express, router, { verifyToken }, analyticsEngine, db, express (+6 more)

### Community 6 - "Community 6"
Cohesion: 0.17
Nodes (7): budgetEngine, db, express, router, { v4: uuidv4 }, { verifyToken, requireRole }, db

### Community 7 - "Community 7"
Cohesion: 0.24
Nodes (8): db, jwt, requireRole(), verifyToken(), db, express, router, { verifyToken, requireRole }

### Community 8 - "Community 8"
Cohesion: 0.29
Nodes (6): envLocalPath, fs, mysql, path, pool, promisePool

### Community 9 - "Community 9"
Cohesion: 0.33
Nodes (4): envLocalPath, fs, mysql, path

### Community 10 - "Community 10"
Cohesion: 0.33
Nodes (5): db, express, router, { v4: uuidv4 }, { verifyToken }

### Community 11 - "Community 11"
Cohesion: 0.33
Nodes (5): db, express, router, { v4: uuidv4 }, { verifyToken }

### Community 12 - "Community 12"
Cohesion: 0.33
Nodes (5): db, express, router, { v4: uuidv4 }, { verifyToken }

### Community 13 - "Community 13"
Cohesion: 0.33
Nodes (5): db, express, router, { v4: uuidv4 }, { verifyToken }

### Community 14 - "Community 14"
Cohesion: 0.33
Nodes (5): db, express, router, { v4: uuidv4 }, { verifyToken }

### Community 15 - "Community 15"
Cohesion: 0.33
Nodes (5): db, express, router, { v4: uuidv4 }, { verifyToken }

### Community 16 - "Community 16"
Cohesion: 0.50
Nodes (3): CreateRABill(), emptyNonBOQ(), STEPS

## Knowledge Gaps
- **173 isolated node(s):** `mysql`, `fs`, `path`, `envLocalPath`, `pool` (+168 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `verifyToken()` connect `Community 7` to `Community 1`, `Community 2`, `Community 5`, `Community 6`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Why does `api` connect `Community 0` to `Community 16`?**
  _High betweenness centrality (0.005) - this node is a cross-community bridge._
- **What connects `mysql`, `fs`, `path` to the rest of the system?**
  _173 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.07806841046277666 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.07575757575757576 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._