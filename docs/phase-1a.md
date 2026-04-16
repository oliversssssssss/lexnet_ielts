# Phase 1A Record

## Goal

Establish a clean monorepo scaffold that can be continued into later phases without prematurely implementing IELTS business logic.

## What Was Added

- Root npm workspace configuration and common repository files
- `apps/web` Next.js app-router scaffold with reserved desktop routes:
  - `/`
  - `/login`
  - `/words`
  - `/words/new`
  - `/words/[wordId]`
- `apps/api` NestJS + Fastify scaffold with reserved modules:
  - `auth`
  - `users`
  - `prisma`
  - `words`
  - `lexemes`
  - `relations`
  - `ai`
  - `queue`
- Initial Prisma schema with first-pass models:
  - `User`
  - `Lexeme`
  - `UserWord`
  - `WordRelation`
- Shared package scaffolds for types and AI prompts

## What Was Intentionally Deferred

- Full login and session implementation
- Complete database design
- IELTS readings / writings / speakings / review workflows
- AI integration runtime logic
- File storage implementation

## Result

The repository now has a consistent Phase 1A foundation that is structured, readable, and ready for Phase 1B feature wiring.
