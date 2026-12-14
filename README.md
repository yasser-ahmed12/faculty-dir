# Online Faculty Staff Directory for Multi University

A web directory that brings faculty members from several universities into one searchable site.
Students and visitors browse and search without logging in; administrators log in to manage the data.

## Deliverables

| Rubric item | Where |
|---|---|
| SRS: Jira, FR, NFR, use cases, activity, ERD + tables, class diagram, SSDs + sequence, architecture, MVC class diagram, front-end design, modules, test cases, object/communication diagrams | `docs/Online_Faculty_Staff_Directory_SRS.docx` (+ `.pdf`) |
| Test cases table (template) | `docs/Test_Cases_Report.docx` (+ `.pdf`), automated in `app/tests` |
| Jira backlog (epics, stories, sprints) | `docs/jira/jira-backlog.csv` — import via Jira CSV importer |
| Diagrams (PNG + SVG) | `docs/diagrams/` |
| Screenshots (desktop + mobile) | `docs/screenshots/` |
| Poster | `poster/poster_A1.pdf` (print), `poster/poster_A3.pdf`, `poster/poster.png` |
| Discussion prep | `DISCUSSION_NOTES.md` |

Regenerate everything from `tools/` (needs Chrome; app running on port 3100 for screenshots):
`node diagrams.js`, `node shots.js`, `node build-docs.js`, `node poster.js`.
Poster names, logos and QR link: edit `poster/config.json`, drop `left.png` / `right.png` into `poster/logos/`, then `node poster.js`.

## Run it

Needs **Node.js 22.5 or newer** (uses the built-in `node:sqlite` driver, so there is no database server to install).

```
cd app
npm install
npm start          # http://localhost:3000   (first run seeds demo data)
npm test           # 24 test cases (TC-01 … TC-24)
npm run seed       # reset the demo data
```

Demo admin account (created by the seed script): **admin / Admin@123**

## Modules

| # | Module | Main routes | Requirements |
|---|--------|-------------|--------------|
| 1 | Admin Authentication | `/admin/login`, `POST /admin/logout` | FR-1.1 – FR-1.3 |
| 2 | Add Faculty (+ universities, departments, courses) | `/admin/faculty/new`, `/admin/universities`, `/admin/courses` | FR-2.1 – FR-2.3 |
| 3 | Manage Faculty (view / update / delete) | `/admin/faculty`, `/admin/faculty/:id/edit` | FR-3.1 – FR-3.4 |
| 4 | Faculty List (browse by university) | `/`, `/faculty?university=` | FR-4.1, FR-4.2 |
| 5 | Refine / Search By | `/faculty?filter=&q=` | FR-5.1 – FR-5.3 |
| 6 | Faculty Profile | `/faculty/:id` | FR-4.3 |

## Architecture

Layered **MVC** (Model–View–Controller) on Express 5:

```
app/
  server.js                  entry point
  src/app.js                 wires middleware, routes, views
  src/routes/                URL -> controller mapping
  src/controllers/           Controllers (C)
  src/views/                 EJS + Bootstrap 5 views (V)
  src/models/entities.js     domain classes (M)
  src/repositories/          data access (M) – Repository pattern
  src/services/validation/   input validation
  src/middleware/            login check, messages, photo upload
  src/config/Database.js     SQLite connection – Singleton pattern
  db/seed.js                 demo data
  tests/                     node:test suites, one per module
```

## Design patterns

| Pattern | Where | Why |
|---------|-------|-----|
| MVC | whole app | separates data, pages and request handling |
| Singleton | `src/config/Database.js` | one shared database connection |
| Repository | `src/repositories/*` | all SQL in one place; controllers never write SQL |

## Security

bcrypt-hashed passwords · parameterised SQL · admin pages behind a login check · image-only uploads up to 2 MB.
