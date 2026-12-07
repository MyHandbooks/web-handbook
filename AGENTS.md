# AGENTS.md — Web Handbook

## Overview
Unified Russian-language web development handbook and interactive cheat-sheet portal built with Angular 22 (`TypeScript 6`) and deployed to GitHub Pages (`https://myhandbooks.github.io/web-handbook/`).

Covers five learning tracks in a single shell:
- `HTML` (semantics, responsive media, native forms, `<dialog>`/`popover`, a11y, SEO)
- `CSS` (23 interactive playgrounds, Flexbox, Grid, animations, variables, math functions)
- `JS` (V8 memory, closures, `this`, OOP, Event Loop, data transformations, DOM/BOM)
- `TS` (type safety, `unknown`, type guards, conditional types, utility types, generics)
- `Angular` (standalone architecture, Signals, RxJS, DI, routing, forms, HTTP, performance, testing, security)

## Repository Layout
- `src/styles/` — design system tokens and base layers (`_themes.scss`, `_variables.scss`, `_reset.scss`, `_typography.scss`, `_shared.scss`).
- `src/app/configs/` — track metadata and CSS navigation (`navigation.ts`, `css-properties.ts`).
- `src/app/core/services/` — catalog, markdown, and article loading (`handbook-catalog.service.ts`, `articles.service.ts`, `markdown.service.ts`).
- `src/app/services/` — global UI state (`theme.service.ts`).
- `src/app/layouts/main-layout/` — shell with 5-track switcher, global search, collapsible sections, and `app-topic-pager`.
- `src/app/shared/components/` — reusable UI building blocks (`section-card`, `topic-pager`, `overview-filter-bar`, `icon`).
- `src/app/components/` — interactive guide primitives (`header`, `footer`, `playground`, `cheat-sheet`, `code-block`, `info-block`, `color-selector`, `unit-selector`).
- `src/app/pages/` — track/section hubs (`track-overview`, `section-overview`) and 23 interactive CSS topic pages (`block-1`..`block-6`).
- `src/app/features/article-viewer/` — Markdown + PrismJS article renderer.
- `public/articles/` — Markdown knowledge base (`articles.json` registry).
- `docs/ROADMAP.md` — phased development plan for visual diagrams, shared primitives, and interactive topics.

## Commands
- Dev server: `npm start`
- Production build: `npm run build`
- Unit tests: `npx ng test --watch=false`

## Engineering & Design Rules
- **Design system consistency**: Never hardcode raw surface or syntax colors in components. Always consume tokens from `src/styles/_themes.scss` and `src/styles/_variables.scss` so both VS Code Light and Dark Modern themes stay crisp (including under eye-comfort / Night Light filters).
- **Component reuse**: Extract shared UI patterns into `src/app/shared/components/` and centralize navigation/catalog logic in `HandbookCatalogService` instead of duplicating template or service logic across pages.
- **Language policy**:
  - User-facing UI, articles, `README.md`, and release notes must be in **Russian** (code identifiers and technical terms stay in English).
  - Internal agent docs (`AGENTS.md`, `.agents/skills/`, `docs/ROADMAP.md`) and commit messages must be in **English**.
- **Zero-Emoji Policy**: No emojis in commits, code, docs, or UI.
- **Commit discipline**: English Conventional Commits (`feat(scope): ...`, `fix(scope): ...`, `refactor(scope): ...`, `style(scope): ...`, `docs(scope): ...`, `ci(scope): ...`).

## Tooling & Verification
- Always run `npm run build` and `npx ng test --watch=false` before pushing.
- Use `Context7` for Angular 22 / TypeScript 6 APIs and verify non-trivial visual changes in a headless browser across both light and dark themes.
