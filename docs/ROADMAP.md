# Web Handbook — Development Roadmap

## Vision
Transform `Web Handbook` from a mixed collection of CSS interactive pages and plain Markdown notes into a cohesive, visually rich interactive learning portal for **HTML, CSS, JavaScript, TypeScript, and Angular**, built on a unified design system and reusable Angular 22 components.

---

## Phase 0: Portal Unification & Foundation (Completed)
- Merged `css-handbook` (23 interactive CSS topics, VS Code Light/Dark themes, playground primitives) and `web-handbook` (Angular 22 + Markdown/PrismJS notes) into a single repository.
- Split tracks into 5 top-level tabs: `HTML`, `CSS`, `JS`, `TS`, `Angular`.
- Added dedicated track overview hubs (`/:track`) with uniform `320px` `app-section-card` previews and section overview pages (`/:track/section/:sectionSlug`).
- Centralized catalog, breadcrumbs, global search, and prev/next pagination in `HandbookCatalogService` + `TopicPagerComponent` + `OverviewFilterBarComponent`.
- Configured direct GitHub Pages deployment via GitHub Actions (`actions/upload-pages-artifact` + `actions/deploy-pages`).

---

## Phase 1: Design System Consolidation & Shared Visual Primitives
**Goal:** Unify all reusable UI components and upgrade Markdown rendering so every article looks as polished as the interactive CSS guides.

1. **Consolidate UI component layer**:
   - Merge `src/app/components/` (`code-block`, `info-block`, `cheat-sheet`, `playground`, `color-selector`, `unit-selector`) and `src/app/shared/components/` into a consistent shared library with clear inputs/outputs.
2. **Upgrade `ArticleViewerComponent` code & callout blocks**:
   - Replace `<details>` code wrappers in `MarkdownService` with the shared `CodeBlock` styling/behavior (one-click copy button, optional collapse for long snippets, unified VS Code Light/Dark tokens).
   - Render structured callouts (`Быстрый старт`, `Подводные камни`, `Шпаргалка`) using shared `InfoBlock` and `CheatSheet` visual styles.
3. **Create core diagram & visualization components** (all theme-aware via `_themes.scss`):
   - `FlowDiagramComponent` — node-and-arrow SVG/CSS diagrams for pipelines, request lifecycles, and event queues.
   - `StepTimelineComponent` — step-by-step execution visualizer with play/next/reset controls.
   - `ComparisonMatrixComponent` — structured side-by-side comparison cards (`comparison-grid`) for APIs and patterns.
   - `EmbeddedWidgetDirective` / dynamic widget slots — allow Markdown articles to mount interactive Angular components inline (e.g. `:::diagram event-loop`).

---

## Phase 2: Replace ASCII Diagrams & Build HTML / JS Interactive Topics
**Goal:** Eliminate all 22 box-drawing ASCII diagrams in `public/articles/` and add live interactive pages for HTML and core JavaScript.

1. **Audit & replace 22 ASCII-box articles**:
   - Convert text-based `┌─┐│└┘` trees and flowcharts across JS, TS, and Angular `.md` files into `FlowDiagramComponent` or clean SVG diagrams.
2. **HTML interactive track**:
   - Native Form Validation & Constraint API live sandbox.
   - `<dialog>` (Top Layer / `::backdrop`) & `popover` interactive playground.
   - Responsive images (`<picture>`, `srcset`, `sizes`) previewer.
3. **JavaScript interactive visualizers**:
   - **Event Loop simulator**: animated Call Stack, Web APIs, Microtask Queue, and Macrotask Queue with step controls.
   - **Scope & Closures visualizer**: lexical environment chain inspection.
   - **`this` binding playground**: `call`, `apply`, `bind`, arrow functions vs regular methods.
   - **Array methods visualizer**: step-by-step `map`, `filter`, `reduce`, `flatMap`, `toSorted`.

---

## Phase 3: TypeScript & Angular Visualizers
**Goal:** Turn abstract type-level and framework internals into clear, interactive mental models.

1. **TypeScript visualizers**:
   - Type narrowing & `unknown` vs `any` flow diagram.
   - Interactive Utility Types (`Pick`, `Omit`, `Partial`, `Required`, `Record`) & `Conditional Types` (`infer`) transformer.
2. **Angular architecture & reactivity visualizers**:
   - **Signals graph**: interactive `signal` -> `computed` -> `effect` dependency graph with live value propagation.
   - **RxJS marble diagrams**: interactive comparison of `switchMap`, `mergeMap`, `concatMap`, and `exhaustMap`.
   - **Dependency Injection tree**: element injector vs environment injector resolution (`@Self`, `@SkipSelf`, `@Optional`, `@Host`).
   - **Change Detection & Zoneless**: component tree check visualization (`Default` vs `OnPush` vs `Zoneless`).
   - **HTTP Interceptor chain**: request/response pipeline diagram.

---

## Phase 4: Search, Learning Progress & Quality
1. **Command Palette (`Ctrl+K`)**: fast keyboard-driven modal search across tracks, sections, keywords, and code snippets.
2. **Study progress & bookmarks**: optional `localStorage` tracking of completed topics and saved cheat sheets.
3. **Accessibility & Performance pass**: keyboard navigation audit, ARIA coverage, and bundle/lazy-chunk verification.
