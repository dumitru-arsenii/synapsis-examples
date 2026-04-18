# synapsis-invoice-intake-example

An Express + Redis + MongoDB example showing how Synapsis processes one submitted document end-to-end and returns the final result directly from the request.

## What This Demonstrates

- `@synapsis/brain` as the workflow root
- `@synapsis/neuron` for document classification, extraction, normalization, risk review, and summaries
- `brain.createAction()` for file, DB, branching, and notification logic
- `brain.createPathway()` for the end-to-end document workflow
- Redis-backed queue, locks, and runtime state through `@synapsis/cortex/redis`
- MongoDB persistence for documents, invoices, manual review tasks, and audit events
- Express API integration with multipart file submission
- Swagger docs at `/docs`
- Dockerized local environment for API + Redis + MongoDB

## Architecture

```text
client -> Express API -> local file storage
                  -> Synapsis Brain pathway
                  -> Redis Cortex (queue + memory + locks)
                  -> MongoDB persistence
                  -> OpenAI-backed neurons
```

## Workflow

`process-uploaded-document`

1. Initialize workflow context
2. Extract raw text from the file
3. Detect document type
4. Save raw document
5. Extract structured invoice data
6. Normalize supplier fields
7. Assess invoice risk
8. Apply deterministic workflow branching
9. Create manual review task when needed
10. Save invoice
11. Generate operator summary
12. Emit notification
13. Finalize the returned result

## Branches

- Happy path: invoice recognized, extraction valid, low risk, invoice saved as auto-approved
- Manual review: invoice is incomplete, low-confidence, or risky, so a review task is created
- Unsupported: non-invoice documents are stored and finalized gracefully without invoice persistence

## Quick Start

1. Install dependencies:

```bash
pnpm install
```

2. Configure environment:

```bash
cp .env.example .env
```

3. Start the app locally:

```bash
pnpm start
```

4. Open Swagger:

```text
http://localhost:3000/docs
```

## Docker Setup

Start just Redis and MongoDB:

```bash
docker compose up -d
```

or:

```bash
pnpm docker:infra:up
```

This starts:

- `redis`
- `mongo`

When running the API directly with `pnpm start` or `tsx watch src/server.ts`, keep your local `.env` on:

- `REDIS_URL=redis://127.0.0.1:6379`
- `MONGODB_URL=mongodb://127.0.0.1:27017`

The `redis` and `mongo` hostnames only work from inside Docker Compose containers.

Stop them with:

```bash
docker compose down -v
```

or:

```bash
pnpm docker:infra:down
```

Start the full stack, including the API:

```bash
docker compose -f infrastructure/docker/compose.yml up --build
```

This starts:

- `api`
- `redis`
- `mongo`

## Environment Variables

- `OPENAI_API_KEY`: required for the live app
- `OPENAI_MODEL`: defaults to `gpt-5.4-mini`
- `REDIS_URL`: Redis connection string
- `MONGODB_URL`: MongoDB connection string
- `MONGODB_DB`: database name
- `UPLOAD_DIR`: local upload storage path
- `CORTEX_KEY_PREFIX`: Redis key prefix for Synapsis runtime state
- `PATHWAY_WAIT_TIMEOUT_MS`: how long the API should wait for the workflow to finish before timing out

## Sample Files

Use the included samples:

- `samples/good-invoice.txt`
- `samples/incomplete-invoice.txt`
- `samples/contract-appendix.txt`

These map to the three main presentation branches.

## API Walkthrough

Upload a file:

```bash
curl -X POST http://localhost:3000/uploads \
  -F "file=@samples/good-invoice.txt"
```

The response is the final processed document result. There is no separate upload resource and no run-tracking API in this smaller demo.

## Synapsis Concept Map

- Brain and shared setup: `src/synapsis/brain.ts` and `src/synapsis/index.ts`
- Neurons: `src/synapsis/neurons/`
- Actions: `src/synapsis/actions/`
- Pathway: `src/synapsis/pathways/process-uploaded-document.ts`
- Keys and names: `src/synapsis/constants.ts`
- Runtime state: Redis keys created by Brain through Cortex

## Observability Story

- Synapsis still executes through the Redis-backed runtime, so the workflow keeps queue, lock, and state semantics internally.
- MongoDB keeps the durable business records: documents, invoices, manual review tasks, and audit events.
- The HTTP API stays intentionally small and returns only the final processed result.

## Failure Modes Covered

- empty text extraction
- unknown document type
- missing invoice number or due date
- inconsistent line-item totals
- low extraction confidence
- unsupported document types

These lead to retries, manual review, or graceful unsupported outcomes rather than silent failure.

## Development Notes

- Tests use an in-memory Cortex plus a deterministic mock agent so they do not require Redis, MongoDB, or OpenAI.
- The live app still uses Redis for queueing, locks, and runtime state through `createRedisCortex()`, but the HTTP request waits for the final workflow output instead of returning an accepted placeholder.
