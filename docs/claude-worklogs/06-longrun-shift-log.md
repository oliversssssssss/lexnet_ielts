# 06 — Long-Run Shift Log

**Session start:** 2026-05-11

---

## Shift 1: L0 + L1 Bootstrap

**Start:** 2026-05-11

### Actions
- Created 05-longrun-master-plan.md, 06-longrun-shift-log.md, 07-acceptance-grid.md, 08-product-audit.md
- Investigated Fastify `Body cannot be empty` root cause
- Found: `apiClient` unconditionally sets `Content-Type: application/json` for ALL requests
- Found: 7 POST endpoints with no body triggering the error
- Fixed `apiClient` to only set JSON content-type when body exists
- Converted read endpoints from POST to GET:
  - `POST /wordnet/study-pack/:id` → `GET`
  - `POST /wordnet/study-packs` → `GET` (query param `ids`)
  - `POST /readings/:id/study-packs` → `GET`
  - `POST /writings/:id/study-packs` → `GET`
- Updated all frontend API clients to use GET for converted endpoints
- Typecheck passes all 4 workspaces

### Key Findings
- The root cause was systemic: `apiClient` wrapped all requests with JSON header
- Fix was 2-line change in client.ts with big blast radius benefit
- All POST-without-body endpoints were semantically reads — converting to GET is the correct fix

### Status: L1 COMPLETE, L0 IN PROGRESS

---

## Shift 2: (next)

