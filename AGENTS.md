# AGENTS.md

## Scope

These instructions apply to the whole repository.

## Project Overview

Corporate brochure website for **ATU Nieruchomości** (ATU Real Estate), a residential property management company based in Gdańsk, Poland.

Built as a fully static, single-page scroll-snap application with a dynamic cross-fading background and section-based navigation.

## Tech Stack

- **Framework**: SvelteKit + Svelte 5 (runes mode)
- **Rendering**: Fully static (`@sveltejs/adapter-static`) — no server-side runtime
- **Styling**: Tailwind CSS v4 with custom design tokens (`@theme`)
- **Language**: TypeScript (`strict: true`)
- **Package manager**: pnpm (Node >= 24 required)
- **Served via**: nginx (unprivileged, port 8080)

## Repository Structure

- `src/lib/components/ui/` — reusable UI primitives (NavBar, GhostButton, SectionNav, etc.)
- `src/lib/components/sections/` — page sections (HeroSection, AboutSection, OfferSection, etc.)
- `src/lib/components/**/__tests__/` — unit/component tests (Vitest + Testing Library)
- `e2e/` — end-to-end tests (Playwright), including visual snapshot tests
- `static/` — static assets (images, fonts, favicons)
- `openspec/` — source of truth for change artifacts and task tracking

## Working Rules

- prefer small, direct changes over abstraction-heavy refactors
- keep components focused — UI primitives in `ui/`, page sections in `sections/`
- UI text content is in Polish; code, comments, and commit messages in English
- use Svelte 5 runes mode (`$state`, `$derived`, `$effect`, `$props`)
- follow the existing design token system in Tailwind CSS v4 (`@theme`)
- do not add server-side runtime code — the site is fully static

## Validation

Before finishing a change, run:

```sh
pnpm check       # TypeScript + Svelte type checking
pnpm lint        # ESLint
pnpm test        # Unit/component tests (Vitest)
pnpm test:e2e    # End-to-end tests (Playwright)
pnpm build       # Production build
```

When formatting is relevant, also run:

```sh
pnpm format      # Prettier (auto-format src/)
```

## OpenSpec

OpenSpec tooling is installed globally — run `openspec init --scope global` once per machine, not per repo. The `openspec/` directory with project specs and changes stays in the repo.

- **Layout**: `openspec/config.yaml` — project context; `openspec/specs/<capability>/spec.md` — current specs; `openspec/changes/<change-name>/` — work in progress; `openspec/changes/archive/<YYYY-MM-DD>-<change-name>/` — completed changes.
- **Sync every change**: Any change to behaviour, design, tooling or conventions must be reflected in `openspec/` in the same piece of work.
- **Capabilities**: `svelte-app`, `design-system`, `unit-tests`, `e2e-tests`, `code-quality`.

## Deployment

- **Docker**: Multi-stage build (`node:24-alpine` for building, `nginxinc/nginx-unprivileged:alpine` for serving on port 8080)
- **CI/CD**: GitHub Actions (`.github/workflows/build-and-push.yaml`) — runs checks on every push/PR; builds and publishes multi-platform Docker images to GHCR on push to `main`
- **Dependencies**: Managed by Renovate (auto-merges minor and patch)
