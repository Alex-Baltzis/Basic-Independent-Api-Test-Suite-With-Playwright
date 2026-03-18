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
│   └── cases/
│       ├── casesApiClient.ts       # Typed HTTP client for sessions + cases
│       ├── types.ts                # TypeScript interfaces (Case, Session, Error, etc.)
│       └── schemas.ts              # JSON Schemas from openapi.yaml for AJV validation
├── config/
│   └── .env.development            # BASE_URL and environment settings
├── devops/
│   └── gitlab-ci.yml               # GitLab CI pipeline definition
├── fixtures/
│   └── casesApiTest.ts             # Playwright fixture: provides `api` client + `logger`
├── helpers/
│   ├── assertionHelpers.ts         # Schema validation, status checks, error assertions
│   └── caseBuilder.ts              # Builder pattern for isolated test data
├── logger/
│   └── index.ts                    # Pino logger (pretty-prints locally, silent in CI)
├── tests/api-tests/cases/
│   ├── sessions.spec.ts            # POST /sessions – token creation
│   ├── cases-crud.spec.ts          # Create / read / update / delete happy paths
│   ├── cases-negative.spec.ts      # 404, 422, 400, invalid params
│   ├── cases-pagination.spec.ts    # Cursor-based pagination across pages
│   ├── cases-uniqueness.spec.ts    # Duplicate name+owner → returns existing
│   ├── cases-contract.spec.ts      # OpenAPI schema validation via AJV
│   ├── cases-stateful-flow.spec.ts # End-to-end: create → read → update → list → delete
│   └── cases-delay.spec.ts         # ?delay= eventual-consistency handling
├── Makefile                        # make up/down/test/report/lint
├── playwright.config.ts            # Playwright config (projects, reporters, timeouts)
├── package.json                    # Dependencies and npm scripts
└── tsconfig.json                   # TypeScript configuration
```

---

## Test suites

| Suite | File | What it covers |
|-------|------|----------------|
| **Sessions** | `sessions.spec.ts` | Token creation, uniqueness, schema, status code |
| **CRUD** | `cases-crud.spec.ts` | Create (with/without owner), read, update (name, owner, timestamps), delete, list with filters |
| **Negative** | `cases-negative.spec.ts` | 404 (GET/PATCH/DELETE), 422 validation (empty name, too long, missing fields), 400 bad JSON, invalid pagination params, double-delete |
| **Pagination** | `cases-pagination.spec.ts` | First/second page, cursor chaining, full iteration, last-page flags, empty owner filter |
| **Uniqueness** | `cases-uniqueness.spec.ts` | Same name+owner → 200 existing, different owner → new case, shape validation |
| **Contract** | `cases-contract.spec.ts` | AJV schema validation of Case, CaseListResponse, SessionResponse, ErrorResponse, rate-limit header |
| **Stateful flow** | `cases-stateful-flow.spec.ts` | Full lifecycle: session → create → read → update → list → delete → verify 404 |
| **Delay** | `cases-delay.spec.ts` | Server delay parameter, min/max values, data visibility after delayed read |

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
make test-ci     # Run in CI mode
make report      # Open HTML report
make lint        # ESLint check
make lint-fix    # Auto-fix lint issues
make clean       # Remove reports, test results, auth files
```

---

## Framework design

### API client (`api/cases/casesApiClient.ts`)

- Every endpoint has two methods: a **raw** variant returning `APIResponse` (for negative tests that inspect status codes) and a **typed** variant returning parsed bodies (for happy-path tests).
- Uses Playwright's `APIRequestContext` — no external HTTP library needed.

### Test data isolation (`helpers/caseBuilder.ts`)

- Builder pattern generates unique `name` and `owner` per invocation using timestamps + random suffixes.
- Tests never collide even when running fully in parallel.
- `CaseBuilder.batchForOwner()` creates N cases sharing one owner for pagination tests.

### Schema validation (`helpers/assertionHelpers.ts`)

- Uses **AJV** with `ajv-formats` (date-time support) to validate responses against JSON Schemas extracted from `openapi.yaml`.
- `assertMatchesSchema()` gives descriptive error messages on mismatch.

### Fixtures (`fixtures/casesApiTest.ts`)

- Each test gets its own `APIRequestContext` (disposed after the test).
- Provides `api` (CasesApiClient) and `logger` (Pino) as fixtures.

### Reporting

- **JUnit XML** (`playwright-report/results.xml`) — machine-parsable for CI.
- **HTML report** (`playwright-report/html/`) — human-readable with failure screenshots.
- **Logger** — Pino logs request/response details only on failure via `logOnFailure`.

---

## CI pipeline (`devops/gitlab-ci.yml`)

| Stage | Job | What it does |
|-------|-----|--------------|
| **build** | `install_dependencies` | `npm ci` + Playwright install, caches `node_modules` |
| **test** | `api_tests` | Starts API as a service, waits for readiness, runs tests, uploads JUnit + HTML artifacts |
| **report** | `publish_report` | Extracts summary from JUnit XML, retains artifacts for 30 days |

---

## Stretch goals implemented

1. **OpenAPI schema validation** — AJV-based contract tests against every response type.
2. **Parallel execution** — `fullyParallel: true` with isolated test data (unique names/owners per test).
3. **Retries for flaky/slow endpoints** — `retries: 2` for delay tests; global retry of 1 (2 in CI).
4. **Delay handling** — dedicated test suite for `?delay=` with timing assertions.

### Flaky-test mitigations

1. **Test data isolation** — every test generates unique identifiers, so parallel runs never share state.
2. **Retry with backoff** — Playwright's built-in retry mechanism is configured per-suite; delay tests get extra retries.
3. **Deterministic assertions** — timing assertions include generous tolerance windows (±50ms); pagination tests use safeguard counters to prevent infinite loops.

### Scaling to 100+ endpoints

1. **API client generator** — generate typed clients from the OpenAPI spec using tools like `openapi-typescript-codegen`.
2. **Contract test generator** — auto-generate schema validation tests from the spec's response definitions.
3. **Shared fixtures** — extract common patterns (auth, data builders, cleanup) into composable fixtures.
4. **Test tagging** — use Playwright's `@tag` annotations to run subsets (smoke, regression, nightly).
5. **Parallelism** — shard across CI runners using `--shard=1/N` for linear scaling.
