# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Application: RxSavings India — Rx Cost-Effectiveness Analyzer

A UI-friendly web app for Indian patients and pharmacists to compare medicine brands by cost-effectiveness. Users can search for medicines by name/drug/composition, view all available brands with their prices, cost-effectiveness scores, Jan Aushadhi availability, and compare brands side-by-side.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/rx-cost-analyzer)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Features

- Search medicines by name, drug, or composition
- Browse medicines by therapeutic category
- View all brand variants with MRP, price per unit, manufacturer
- Cost-effectiveness score (0-100) and rating (Excellent/Good/Average/Expensive)
- Jan Aushadhi store availability highlight
- Best Value brand badge
- Side-by-side brand comparison
- Analytics dashboard: total medicines, brands, avg savings, top savings categories
- Trending medicines

## Database Schema

- `medicines` — generic drug info (name, composition, category, uses, side effects, drug interactions)
- `brands` — brand variants per medicine (brand name, manufacturer, pack size, MRP, price/unit, Jan Aushadhi, isGeneric, cost-effectiveness)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Artifacts

- `artifacts/rx-cost-analyzer` — React Vite frontend (previewPath: /)
- `artifacts/api-server` — Express API server (previewPath: /api)
