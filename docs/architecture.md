# Architecture Decision Records

This document captures key architectural decisions made in this project.

---

## ADR-001: Clean Architecture

**Status**: Accepted

**Context**: We need a maintainable, testable architecture for a financial application that may grow in complexity.

**Decision**: Adopt Clean Architecture with four layers: Domain → Application → Infrastructure → Presentation.

**Consequences**:

- Business logic is isolated from framework and database concerns
- Easy to swap infrastructure (e.g., switch from Prisma to another ORM)
- More boilerplate code (entities, DTOs, mappers, use cases)
- Steep learning curve for developers unfamiliar with the pattern

---

## ADR-002: Next.js Server Actions

**Status**: Accepted

**Context**: We need a way to handle form submissions and data mutations from the UI.

**Decision**: Use Next.js Server Actions instead of API routes.

**Consequences**:

- Simpler architecture (no REST API layer)
- Automatic form handling with progressive enhancement
- Type-safe client-server communication
- Coupled to Next.js framework

---

## ADR-003: Strategy Pattern for Settlements

**Status**: Accepted

**Context**: Different families may want different settlement calculation methods.

**Decision**: Use the Strategy Pattern (`ISettlementStrategy`) to allow pluggable settlement algorithms.

**Consequences**:

- Easy to add new settlement strategies without modifying existing code
- Currently only `SimpleSettlementStrategy` is implemented
- Open for extension (proportional split, equal split, etc.)

---

## ADR-004: Dependency Injection Container

**Status**: Accepted

**Context**: Clean Architecture requires dependency inversion. We need a way to wire up dependencies.

**Decision**: Use a simple manual DI container (`src/lib/di/container.ts`) instead of a framework.

**Consequences**:

- Full control over dependency lifecycle
- No additional library dependency
- Manual wiring is more explicit but requires updating container when adding features

---

## ADR-005: Prisma with Driver Adapter

**Status**: Accepted

**Context**: Prisma 7 introduced a new driver adapter pattern for database connections.

**Decision**: Use `@prisma/adapter-pg` with the `pg` driver for PostgreSQL connections.

**Consequences**:

- More control over connection pooling
- Required for Prisma 7 compatibility
- Requires `prisma.config.ts` for configuration

---

## ADR-006: File Naming Convention

**Status**: Accepted

**Context**: Need a consistent file naming convention across the project.

**Decision**: All files and folders use `kebab-case`. Interface files are prefixed with `i-` (e.g., `i-person-repository.ts`).

**Consequences**:

- Consistent naming across all layers
- Avoids macOS case-insensitive filesystem issues
- Clear distinction between interface and implementation files

---

## ADR-007: Strict TypeScript Configuration

**Status**: Accepted

**Context**: Want to catch as many errors as possible at compile time.

**Decision**: Enable strict mode plus additional flags: `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `noUncheckedIndexedAccess`, `forceConsistentCasingInFileNames`.

**Consequences**:

- Catches more bugs at compile time
- Requires more explicit type annotations in some cases
- Array indexing returns `T | undefined` (requires null checks)
