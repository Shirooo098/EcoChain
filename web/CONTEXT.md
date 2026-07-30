# EcoChain Web Frontend Context & Architecture

This document defines the architectural vocabulary, directory structures, and design guidelines for the EcoChain Web Governance Portal (`web/` workspace).

## 1. Directory & Component Architecture

### Separation of Primitives and Feature Modules
To preserve clean architectural boundaries between reusable design library elements and specific app feature logic:
- **`src/components/ui/`** — Strictly reserved for universal **shadcn/ui** primitives (e.g. `button.tsx`, `card.tsx`, `input.tsx`). No page-specific or application domain components are permitted within this folder.
- **`src/components/{page}/`** — Dedicated home for feature and page-scoped components (e.g., `src/components/dashboard/dashboard-header.tsx`, `session-details-card.tsx`). Subcomponents should preferably be designed as pure components relying on explicit props (such as user metadata and callback handlers) to simplify unit testing and decoupling from context providers.

### Flat Page Routing Convention
- **Direct Page Files (`src/pages/*.tsx`)** — Pages are declared directly inside `src/pages/` using intuitive file titles (e.g., `src/pages/dashboard.tsx`, `src/pages/login.tsx`).
- **No Redundant Re-exports** — Creating redundant single-line `index.ts` or `index.tsx` wrapper directories for individual pages is explicitly prohibited to eliminate boilerplate and streamline file navigation.

## 2. Design System & Styling

- **Tailwind CSS v4 & shadcn/ui** — Uses reactive semantic design tokens (`--background`, `--primary`, etc.) mapped via `@theme inline` inside `src/index.css`.
- **Reactive Dark Mode Toggle** — Managed globally by `ThemeProvider` (`src/context/theme-context.tsx`) wrapped around `App.tsx`. Tailwind CSS class toggles rely on `@custom-variant dark (&:where(.dark, .dark *));` to guarantee instant styling updates across components without requiring full page reloading.

## 3. Authentication & Role Governance

- **Better-Auth Web Client (`src/lib/auth-client.ts`)** — Standardizes web session state via HTTP cookies (`credentials: "include"`).
- **Role-Based Gating** — Enforces platform role distinctions (`admin`, `moderator`, `user`), coordinating with backend role bootstrapping scripts (`pnpm seed:admin`) and strict session revocation protocols.
