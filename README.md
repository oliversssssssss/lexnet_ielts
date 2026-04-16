# LexNet IELTS

LexNet IELTS is a desktop-first web application for IELTS preparation, built around a personal English knowledge network and an AI-assisted review workflow.

This repository is currently in **Phase 1A: monorepo scaffold initialization**. The goal of the current phase is to provide a clean, runnable foundation for continued development without implementing business workflows ahead of schedule.

## Stack

- Frontend: Next.js + TypeScript + Tailwind CSS + React Query
- Backend: NestJS + Fastify + Prisma
- Database: PostgreSQL
- Queue: Redis + BullMQ
- Storage: S3/R2 abstraction reserved for a later phase

## Workspace Layout

```text
apps/
  api/               NestJS + Fastify API scaffold
  web/               Next.js app router scaffold
packages/
  prompts/           Centralized AI prompt templates
  shared-types/      Shared DTO/type definitions
prisma/
  schema.prisma      Initial database schema
docs/
  phase-1a.md        Current phase record
```

## Monorepo Strategy

The project uses **npm workspaces** to keep the setup minimal and stable while still allowing separate apps and shared packages.

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` into `.env` and adjust local values if needed.

3. Generate Prisma client:

   ```bash
   npm run prisma:generate
   ```

4. Start the web app:

   ```bash
   npm run dev:web
   ```

5. Start the API:

   ```bash
   npm run dev:api
   ```

## Current Scope Boundary

- Included: repository structure, app scaffolds, shared packages, initial Prisma models, and project documentation.
- Excluded for this phase: auth flow, IELTS business features, AI pipelines, review logic, and production infrastructure.
