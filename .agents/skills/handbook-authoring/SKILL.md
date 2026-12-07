---
name: handbook-authoring
description: Workflow and design checklist for creating shared visual components, replacing ASCII diagrams with graphics, and building interactive handbook topics in Web Handbook.
---

# Handbook Authoring & Visual Upgrade Skill

Follow this checklist when adding or upgrading topics, visual diagrams, or shared components in `web-handbook`:

1. **Choose the right format**:
   - Use an **interactive Angular component** (`loadComponent` route) for topics that benefit from live manipulation, step-by-step state machines, or animated visualizers (e.g., CSS layouts, Event Loop, RxJS operators, Signals graph, DI tree).
   - Use **enriched Markdown + embedded visual blocks/widgets** for conceptual references and cheat sheets.
2. **Replace ASCII diagrams with real graphics**:
   - Never leave box-drawing ASCII art (`┌─┐│└┘`) inside `<pre><code>` blocks.
   - Build clean SVG or structured HTML/CSS diagrams using semantic theme tokens (`--surface-elevated`, `--gray-100`, `--gray-200`, `--primary`, `--success`, `--warning`, `--accent`) from `src/styles/_themes.scss`.
3. **Reuse shared primitives**:
   - Place reusable visual blocks (flow diagrams, step timelines, comparison matrices, interactive sandboxes) under `src/app/shared/components/`.
   - Register new routes/topics through `HandbookCatalogService` (`src/app/core/services/handbook-catalog.service.ts`) and `src/app/configs/navigation.ts` so track overviews, section pages, breadcrumbs, search, and pagers stay synchronized automatically.
4. **Keep Russian UX and zero-emoji discipline**:
   - All headings, explanations, labels, and tooltips shown to readers must be clear Russian with accurate English technical terms and zero emojis.
5. **Verify before commit**:
   - Run `npm run build` and `npx ng test --watch=false`.
   - Inspect both Light and Dark themes in the browser to confirm contrast, spacing, and mobile layout.
