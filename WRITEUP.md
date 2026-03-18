# Short Write-up

This write-up addresses the stretch goals defined in the requirements.

## Top 3 Flaky-Test Mitigations

Flaky tests are a common challenge in API automation, often caused by shared state, timing issues, or network blips. Here are the top three mitigations used (or that would be used) in this framework:

### 1. Strict Test Data Isolation

**Problem:** Tests failing because another test modified or deleted the data they were relying on (e.g., when running in parallel).
**Mitigation:** Every test must generate and use its own unique identifiers and test data. In this framework, the `caseBuilder` uses timestamps and random suffixes to ensure that `name` and `owner` are universally unique for each test invocation. By ensuring that no two tests operate on the same data footprint, we can safely run the entire suite with `fullyParallel: true` without fear of collisions (with some caveats).

### 2. Retry Mechanisms with Backoff

**Problem:** Transient network errors or temporary service unavailability causing random failures.
**Mitigation:** Implementing a robust retry strategy at the framework level. Playwright is configured to retry failing tests (e.g., `retries: 2` in CI). Some simple failures are not such a big issue on an independent test suite because the build is not directly dependent on the tests.

### 3. Deterministic Assertions and Safeguards

**Problem:** Hardcoded waits (`sleep`) that are either too short (causing failures) or too long (slowing down the suite), as well as infinite loops in pagination.
**Mitigation:** 

- **Tolerance Windows:** When asserting on timings (like the `delay` functionality), assertions use generous tolerance windows (e.g., ±50ms) rather than exact millisecond matches to account for variable server processing times.
- **Polling over Sleeping:** Instead of waiting blindly, the framework would poll the endpoint until a condition is met (or a timeout is reached).
- **Infinite Loop Safeguards:** For pagination tests, a hard counter (`safeguard`) is implemented in `do...while` loops to ensure the test forcefully fails rather than hanging indefinitely if the API's `next_cursor` logic breaks.

---

## Scaling to 100+ Endpoints

Scaling a test framework from a handful of endpoints to 100+ requires shifting from manual boilerplate to automation and modularity. Here is how this framework would scale:

### 1. Auto-Generation of API Types (Preserving Playwright's Native Context)

Tools like `openapi-typescript-codegen` or `orval` typically output `fetch` or `axios` clients, which bypass Playwright's native `APIRequestContext`. Playwright's native context is critical for automatically sharing authentication state, managing cookies, and simplifying RBAC testing.

To scale to 100+ endpoints without losing Playwright's native features, we would:

- **Generate Only Types:** Use a tool like `openapi-typescript` to generate *strictly* TypeScript definitions (interfaces for requests, responses, and parameters) directly from the `openapi.yaml` spec, without generating any underlying HTTP client.
- **Custom Playwright Wrapper:** Build a lightweight, typed base class around Playwright's `APIRequestContext` that consumes these generated types. If boilerplate becomes too large, use custom Handlebars templates (e.g., via `openapi-generator-cli` or custom AST scripts) to auto-generate the endpoint methods (e.g., `createCase`, `getCase`) so they explicitly call `this.request.post()` / `this.request.get()`, keeping the native Playwright context intact while remaining type-safe.

Example pattern:

```typescript
import { APIRequestContext } from '@playwright/test';
import { paths } from './types/api'; // Auto-generated pure types

type CreateCaseBody = paths['/cases']['post']['requestBody']['content']['application/json'];
type CreateCaseResponse = paths['/cases']['post']['responses']['201']['content']['application/json'];

export class CasesPlaywrightClient {
  constructor(private request: APIRequestContext) {}

  async createCase(data: CreateCaseBody): Promise<CreateCaseResponse> {
    const response = await this.request.post('/cases', { data });
    return response.json();
  }
}
```

This gives the best of both worlds: type safety from OpenAPI automation and powerful context management from Playwright's native HTTP client.

### 2. Contract Test Automation

Instead of writing manual schema validation tests for every endpoint, we can build a dynamic contract test generator. By reading the OpenAPI spec at runtime (or via a script), the framework can auto-generate baseline contract tests that assert response shapes and HTTP status codes for every defined path and method.

### 3. Modularization and Composable Fixtures

As the domain grows, putting all API calls into a single `CasesApiClient` becomes unmaintainable. 

- We would split clients by domain (e.g., `UsersClient`, `PaymentsClient`, `CasesClient`).
- Playwright fixtures would be composed to provide domain-specific context (e.g., a test might request `authenticatedUserApi` or `adminApi` instead of a generic `api`). This encapsulates setup and teardown logic per domain.

### 4. Test Tagging and Sharding

With 100+ endpoints, running the full suite on every commit might become too slow.

- **Tagging:** We would implement Playwright `@tags` (e.g., `@smoke`, `@regression`, `@billing`) to allow developers to run only the relevant subset of tests locally or on minor PRs.
- **CI Sharding:** To keep CI execution times low, we would utilize Playwright's native sharding (`--shard=1/N`) to distribute the test suite across multiple parallel CI runners.

### 5. Centralized Test Data Management

For a massive API, creating nested dependencies (e.g., creating a User, to create a Team, to create a Project, to create a Case) in every test setup is inefficient. We would implement:

- **Seed Scripts / Database Snapshots:** Pre-seeding a baseline state for read-only tests.
- **Dedicated Data Creators:** Specialized helper classes that handle complex dependency chains, ideally using backend shortcuts (like direct DB access or internal APIs) for setup to save time, reserving the public API strictly for the test assertions.

**Caveat:** If seeding is done once at the beginning of the run, test independence is lost and running a smaller subset becomes painfully expensive—you must execute the full seed (and any dependent setup) just to run a few tests. Prefer **on-demand seeding** or **per-suite fixtures** that create only the data needed for that subset, so developers can run `npm test -- --grep @billing` without paying the cost of a global seed.

