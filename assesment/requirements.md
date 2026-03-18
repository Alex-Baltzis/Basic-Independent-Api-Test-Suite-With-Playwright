# SET Take-Home: API Testing & Test Framework

## Scenario

This repo contains a small **Cases REST API** (Go service) and its **OpenAPI spec**. The target is to test it, not to change the API itself.

- Run the API via **Docker** (e.g. `make up` or `docker-compose up -d`).
- Write **black-box automated tests** against the running API.
- Build a **small testing framework layer** (client, config, helpers, reporting) to show structure and extensibility.
- Add **CI** that boots the container, runs tests, and uploads artifacts.
- Produce **test reports**

---

## What Is provided

- **API service:** Go REST API with sessions and case CRUD (see `openapi.yaml`).
- **Docker:** `docker-compose` to run the API; use it as the target for your tests.
- **Behaviors to test:**
  - **Sessions:** `POST /sessions` returns a token and expiry.
  - **Cases CRUD:** Create, get, list, update, delete.
  - **Pagination:** `GET /cases?owner=&limit=&cursor=` — cursor-based, `next_cursor` and `has_more`.
  - **Uniqueness:** `POST /cases` — case is unique by (name, owner); same name+owner returns existing case (200 + existing body).
  - **Validation:** Invalid or missing fields return **structured errors** (`error`, `code`, `details`).
  - **Rate-limit header:** Some responses include `X-RateLimit-Remaining`; your tests should not assume it on every response.
  - **Optional:** `GET /cases?delay=100` — server may delay (ms) to simulate eventually-consistent behavior; design tests accordingly.

---

## What should be Implemented

### 1. Test harness (framework layer)

- **Config:** Base URL, optional auth token, timeouts (e.g. env or config file).
- **API client:** Typed, minimal wrapper around HTTP (e.g. for sessions and cases).
- **Assertion helpers:** Status codes, JSON schema or structure checks, error-format validation.
- **Test data:** Builders or fixtures for creating cases/sessions; consider isolation (e.g. unique names/owners per run).

You don’t need to implement an HTTP library — use your language’s standard or a test library (e.g. Go `testing` + `testify`, or pytest/jest). The goal is a **clear framework structure** (client, config, reporting, CI), not reinventing Playwright.

### 2. Test suites

- **Happy paths:** Sessions; create/get/update/delete case; list with and without filters.
- **Negative cases:** 404, validation errors (422), bad JSON (400), invalid cursor/params.
- **Contract/schema:** Response shapes and error format match expectations (e.g. from OpenAPI).
- **At least one stateful flow:** Create → read → update → list → delete in one test or a small sequence.

### 3. CI pipeline

- Start the API (e.g. `docker-compose up -d` or equivalent).
- Run your test suite.
- Upload **artifacts:** test report, logs (e.g. JUnit XML + HTML or Markdown summary).

### 4. Reporting

- **Code parsable report (eg. JUnit XML)** so CI can parse results.
- **Human-readable report** (e.g. HTML or Markdown summary).
- **Failure diagnostics:** Include request/response dumps **only on failure** (avoid leaking secrets).

---

## Stretch goals (optional)

- OpenAPI-based schema validation of responses.
- Parallel test execution with stable results.
- Retries/timeouts for flaky or slow endpoints (e.g. `?delay=`).
- Short write-up: “Top 3 flaky-test mitigations you used or would use” and “How you would scale this to 100+ endpoints.”

## How to run the API (reference)

```bash
make up
# API: http://localhost:8080
# OpenAPI: openapi.yaml
```

```bash
make down   # stop
```

Use the OpenAPI spec and the behaviors above as the **contract** for your tests.
