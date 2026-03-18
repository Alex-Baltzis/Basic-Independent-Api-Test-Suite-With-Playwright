.PHONY: up down test test-headed report lint clean install

# ── API lifecycle ────────────────────────────────────────────────────────────

up:
	docker compose up -d

down:
	docker compose down

# ── Test targets ─────────────────────────────────────────────────────────────

install:
	npm ci
	npx playwright install --with-deps chromium

test:
	ENVIRONMENT=development npx playwright test --project="Cases API"

test-headed:
	ENVIRONMENT=development npx playwright test --project="Cases API" --headed

test-debug:
	ENVIRONMENT=development npx playwright test --project="Cases API" --debug

test-ci:
	CI=true ENVIRONMENT=development npx playwright test --project="Cases API"

# ── Reporting ────────────────────────────────────────────────────────────────

report:
	npx playwright show-report playwright-report/html

# ── Code quality ─────────────────────────────────────────────────────────────

lint:
	npx eslint .

lint-fix:
	npx eslint . --fix

# ── Cleanup ──────────────────────────────────────────────────────────────────

clean:
	rm -rf playwright-report test-results allure-results auth/*.json
