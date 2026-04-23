# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server at localhost:3000
npm run build        # Production build
npm run lint         # ESLint + Prettier check
npm test             # Run all tests (Vitest + jsdom)
npm run test:coverage # Run tests with V8 coverage report

# Run a single test file
npx vitest run src/lib/utils/format-price.test.ts

# Prisma
npx prisma migrate dev    # Apply migrations (dev)
npx prisma generate       # Regenerate Prisma client after schema changes
npx prisma studio         # Open DB browser

# Add shadcn component
npx shadcn add <component>
```

## Architecture

**Stack:** Next.js 15 (App Router) + React 19 RC + TypeScript + Prisma (PostgreSQL) + Tailwind CSS v3 + shadcn/ui

**Key architectural patterns:**
- `src/app/` — Next.js App Router pages and layouts (RSC by default)
- `src/lib/` — Shared utilities; colocate unit tests as `*.test.ts` alongside source files
- `src/tests/mocks/` — MSW handlers for HTTP mocking in tests; `server.ts` sets up the MSW server
- `src/tests/setup.ts` — Global test setup (starts MSW server around each test)
- `prisma/schema.prisma` — Single source of truth for the data model
- `stitch/` — Design system documentation and screen references (not deployed code)

**Path aliases:** `@/` maps to `src/` (configured in `tsconfig.json` and resolved in Vitest via `vite-tsconfig-paths`).

**shadcn/ui config:** Style `base-nova`, icon library `lucide`, components alias `@/components/ui`.

## Data Model

Core entities in `prisma/schema.prisma`:
- `User` (roles: CUSTOMER | ADMIN) → has one `Cart`, one `Wishlist`, many `Order`s, many `TryOn`s
- `Product` → has many `Image`s and `Variant`s (size + color + stock + SKU)
- `TryOn` — AI virtual try-on feature; statuses: PENDING → PROCESSING → DONE | FAILED; supports anonymous sessions (`sessionId`) or authenticated users (`userId`)
- `Order` → `OrderItem`s; address stored as JSON; payment tracked via `paymentId`
- Prices are always stored in **cents** (`priceCents`, `totalCents`)

## Design System

Defined in `stitch/3-design-system.md`. Key rules that affect implementation:

- **No borders for sectioning** — use background color shifts (`surface-container` tiers) instead of `border` or dividers
- **Ghost borders only** — if an accessible border is required (e.g., inputs), use `outline-variant` at 15% opacity
- **Brand colors:** primary `#570000`, primary_container `#800000`; brand palette in Tailwind as `brand.*`
- **Typography:** `font-display` = Fraunces/Noto Serif (headlines), `font-body` = Inter/Manrope (body/labels)
- **Ambient shadows only** — blur 20–40px, opacity 4–8%, tinted (not black)
- **Glassmorphism** for floating nav/overlays; **gradient CTAs** from primary → primary_container

## Testing

Tests use Vitest with jsdom environment and `@testing-library/react`. MSW intercepts HTTP calls — add handlers in `src/tests/mocks/handlers.ts`. Tests co-located with source files use the same path alias resolution as the app.
