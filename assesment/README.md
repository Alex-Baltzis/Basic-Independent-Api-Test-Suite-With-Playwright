# SET Take-Home: Cases API

A small REST API used as the **target** for a Software Engineer in Test (SET) take-home assignment. The API is provided as-is; future teammate add **tests**, a **test framework**, **CI**, and **reporting**.

## Quick start

```bash
docker compose up -d
```

API base URL: **http://localhost:8080**

- **OpenAPI spec:** [openapi.yaml](openapi.yaml)
- **future teammate instructions and what we look for:** [requirements.md](requirements.md)

## API overview

| Method | Path | Description |
|--------|------|-------------|
| POST | `/sessions` | Create session; returns token and expiry |
| POST | `/cases` | Create case (unique by name + owner; returns existing if same) |
| GET | `/cases` | List cases (`owner`, `limit`, `cursor`, optional `delay`) |
| GET | `/cases/{id}` | Get case by ID |
| PATCH | `/cases/{id}` | Update case |
| DELETE | `/cases/{id}` | Delete case |

Validation errors return a structured body: `error`, `code` (e.g. `VALIDATION`), and optional `details`. Some responses include `X-RateLimit-Remaining`.

## For future teammates

1. Read **[requirements.md](requirements.md)** for the full spec and what we look for.
2. Start the API with `docker compose up -d`.
3. Implement the test framework and tests, then wire them to `make test`.
4. Add CI that runs the tests and uploads reports. Choose any platform you are more familiar with (Gitlab pipeline, Azure pipelines etc). While this will not obviously run it can showcase structure and thinking. 

## Build and run locally (without Docker)

```bash
go build -o api ./cmd/api
./api
```

Listen address: `:8080`.
