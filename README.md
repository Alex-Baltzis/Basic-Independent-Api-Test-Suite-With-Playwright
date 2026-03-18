# Cases API – Test Automation Suite

Playwright + TypeScript test framework for black-box testing the **Cases REST API**.

## Quick start

```bash
# 1. Start the API
make up                 # or: docker compose up -d

# 2. Install dependencies
make install            # or: npm ci && npx playwright install --with-deps chromium

# 3. Run all tests
make test               # or: npm test
```

The API runs on **http://localhost:8080**. See the [OpenAPI spec](openapi.yaml) for full contract details.

---

## Project structure

```
├── api/
│   ├── apiClients/
│   │   ├── baseApiClient.ts           # Base HTTP client (Playwright APIRequestContext)
│   │   ├── casesApiClient.ts          # Typed client for cases endpoints
│   │   ├── sessionApiClient.ts        # Typed client for session endpoints
│   │   └── completeApiClient.ts       # Aggregates all API clients
│   ├── interfaces/
│   │   ├── requestInterfaces/cases.ts # Request body interfaces
│   │   ├── responseInterfaces/        # Case, Session, Error response interfaces
│   │   └── index.ts                   # Re-exports
│   └── schemas/
│       ├── caseSchemas.ts             # JSON Schemas for Case, CaseListResponse (AJV)
│       ├── sessionSchemas.ts          # JSON Schema for SessionResponse
│       ├── genericSchemas.ts          # JSON Schema for ErrorResponse
│       └── index.ts                   # Re-exports
├── config/
│   ├── .env.development               # Development environment settings
│   └── .env.staging                   # Staging environment settings
├── fixtures/
│   ├── casesApiTest.ts                # Playwright fixture: provides `api` client + `logger`
│   └── envSettings.ts                 # Environment configuration loader
├── helpers/
│   ├── assertionHelpers.ts            # Schema validation, status checks, error assertions
│   └── generalHelpers.ts              # General-purpose utility helpers
├── logger/
│   └── index.ts                       # Pino logger (pretty-prints locally, silent in CI)
├── test-data/
│   ├── builders/caseBuilder.ts        # Builder pattern for isolated test data
│   ├── entities/case.ts               # Case entity definition
│   ├── input/cases.ts                 # Predefined test data inputs
│   └── mappers/caseMapper.ts          # Maps entities to API request bodies
├── tests/api-tests/
│   ├── cases/
│   │   ├── cases-crud.spec.ts         # Create / read / update / delete happy paths
│   │   ├── cases-negative.spec.ts     # 404, 422, 400, invalid params
│   │   ├── cases-pagination.spec.ts   # Cursor-based pagination across pages
│   │   ├── cases-uniqueness.spec.ts   # Duplicate name+owner → returns existing
│   │   ├── cases-contract.spec.ts     # OpenAPI schema validation via AJV
│   │   ├── cases-stateful-flow.spec.ts# End-to-end: create → read → update → list → delete
│   │   ├── cases-delay.spec.ts        # ?delay= eventual-consistency handling
│   │   └── cases-rate-lmit.spec.ts    # Rate-limit header assertions for cases
│   └── sessions/
│       ├── sessions.spec.ts           # POST /sessions – token creation
│       └── rate-lmit.spec.ts          # Rate-limit header assertions for sessions
├── .github/workflows/test.yml         # GitHub Actions CI pipeline
├── Makefile                           # make up/down/test/report/lint
├── playwright.config.ts               # Playwright config (projects, reporters, timeouts)
├── package.json                       # Dependencies and npm scripts
├── tsconfig.json                      # TypeScript configuration
└── WRITEUP.md                         # Stretch goals write-up (flaky mitigations, scaling)
```

---

## Test suites

| Suite | File | What it covers |
|-------|------|----------------|
| **Sessions** | `sessions/sessions.spec.ts` | Token creation, schema, status code |
| **Session Rate Limit** | `sessions/rate-lmit.spec.ts` | Rate-limit header assertions for sessions |
| **CRUD** | `cases/cases-crud.spec.ts` | Create (with/without owner), read, update (name, owner, timestamps), delete, list with filters |
| **Negative** | `cases/cases-negative.spec.ts` | 404 (GET/PATCH/DELETE), 422 validation (empty name, too long, missing fields), 400 bad JSON, invalid pagination params, double-delete |
| **Pagination** | `cases/cases-pagination.spec.ts` | First/second page, cursor chaining, full iteration, last-page flags, empty owner filter |
| **Uniqueness** | `cases/cases-uniqueness.spec.ts` | Same name+owner → 200 existing, different owner → new case, shape validation |
| **Contract** | `cases/cases-contract.spec.ts` | AJV schema validation of Case, CaseListResponse, ErrorResponse |
| **Stateful flow** | `cases/cases-stateful-flow.spec.ts` | Full lifecycle: create → read → update → list → delete → verify 404 |
| **Delay** | `cases/cases-delay.spec.ts` | Server delay parameter, min/max values, data visibility after delayed read |
| **Cases Rate Limit** | `cases/cases-rate-lmit.spec.ts` | Rate-limit header assertions for cases |

---

## Running tests

```bash
# All tests
npm test

# With visible browser (Playwright UI)
npm run test:cases:headed

# Debugger
npm run test:cases:debug

# CI mode (stricter retries, line reporter)
npm run test:ci

# Open HTML report
npm run test:report
```

### Make targets

```bash
make up          # Start API container
make down        # Stop API container
make install     # Install deps + Playwright browsers
make test        # Run all Cases API tests
make test-headed # Run with visible browser
make test-debug  # Run with Playwright debugger
make test-ci     # Run in CI mode
make report      # Open HTML report
make lint        # ESLint check
make lint-fix    # Auto-fix lint issues
make clean       # Remove reports, test results, auth files
```

---

## Framework design

### API client (`api/apiClients/`)

- **Base client** (`baseApiClient.ts`) wraps Playwright's `APIRequestContext` — no external HTTP library needed.
- **Domain clients** (`casesApiClient.ts`, `sessionApiClient.ts`) provide typed methods per endpoint.
- Every endpoint has two methods: a **raw** variant returning `APIResponse` (for negative tests that inspect status codes) and a **typed** variant returning parsed bodies (for happy-path tests).
- **Aggregate client** (`completeApiClient.ts`) composes all domain clients into a single entry point.

### Test data (`test-data/`)

- **Builder** (`builders/caseBuilder.ts`) generates unique `name` and `owner` per invocation using timestamps + random suffixes.
- **Entities** (`entities/case.ts`) define the test data shape.
- **Mappers** (`mappers/caseMapper.ts`) translate entities into API request bodies.
- **Inputs** (`input/cases.ts`) provide predefined test data for common scenarios.
- Tests never collide even when running fully in parallel.

### Schema validation (`helpers/assertionHelpers.ts`)

- Uses **AJV** with `ajv-formats` (date-time support) to validate responses against JSON Schemas extracted from `openapi.yaml`.
- `assertMatchesSchema()` gives descriptive error messages on mismatch.

### Fixtures (`fixtures/`)

- `casesApiTest.ts` — each test gets its own `APIRequestContext` (disposed after the test). Provides `api` (API clients) and `logger` (Pino) as fixtures.
- `envSettings.ts` — loads environment-specific configuration from `config/`.

### Reporting

- **JUnit XML** (`playwright-report/results.xml`) — machine-parsable for CI.
- **HTML report** (`playwright-report/html/`) — human-readable with failure details.
- **Logger** — Pino logs request/response details only on failure.

---

## CI pipeline (`.github/workflows/test.yml`)

GitHub Actions workflow with manual dispatch (supports `project`, `grep`, and `grep-invert` inputs).

| Job | What it does |
|-----|--------------|
| **install** | `npm ci` + Playwright install, caches `node_modules` |
| **test** | Restores cache, runs Playwright tests (with optional grep filters), uploads JUnit + HTML artifacts |
| **report** | Extracts summary from JUnit XML, retains final report artifacts for 30 days |

---

## Stretch goals implemented

1. **OpenAPI schema validation** — AJV-based contract tests against every response type.
2. **Parallel execution** — `fullyParallel: true` with isolated test data (unique names/owners per test).
3. **Retries for flaky/slow endpoints** — `retries: 2` for delay tests; global retry of 1 (2 in CI).
4. **Delay handling** — dedicated test suite for `?delay=` with timing assertions.

See **[WRITEUP.md](WRITEUP.md)** for the full stretch goals write-up covering flaky-test mitigations and scaling to 100+ endpoints.
