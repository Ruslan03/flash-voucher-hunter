---
name: wireframe-to-ui
description: Convert wireframes, sketches, or UI references into responsive React interfaces using 100% shadcn/ui styling and strict Atomic Design (atoms, molecules, organisms, templates). Use when slicing or generating UI components and screens from visual references.
---

# Wireframe to UI

Translate a wireframe or visual reference into responsive, production-ready UI components using **100% shadcn/ui** for styling/theming and **Atomic Design** for component structure.

This skill covers **component generation and visual UI only**. It does not dictate project folder roots, routing, state management, or code validation/QA steps.

## Core Rules

1. **100% shadcn/ui theme & styling control**
   - Treat `components.json`, global CSS variables, typography, radii, light/dark mode, and installed shadcn variants as immutable.
   - Never edit theme tokens, CSS variables, fonts, radius scales, or color palettes to match a wireframe.
   - Use only existing semantic tokens (`bg-background`, `text-foreground`, `bg-muted`, `border-border`, `text-primary`, etc.) and the project's configured icon library.
   - Never introduce another UI library, icon library, font, arbitrary hex colors, or decorative gradients.

2. **Inspect before importing**
   - Read `components.json` and existing primitives before writing code.
   - Match the installed primitive engine and API exactly (e.g., Base UI `render` prop vs Radix `asChild`), rather than assuming upstream defaults.
   - Install missing shadcn primitives on demand using the project's shadcn CLI (`npx shadcn@latest add <name>` or project equivalent).

3. **Agnostic root, strict Atomic Design inside**
   - Do **not** change where the project keeps its components (e.g., `components/`, `src/components/`, or a user-specified directory).
   - Inside that component root, organize all generated UI into the four Atomic Design layers:
     - `atoms/` — shadcn/ui primitives and minimal indivisible UI units (e.g., `button`, `input`, `badge`, `brand-logo`).
     - `molecules/` — cohesive combinations of `atoms/` serving one UI task (e.g., `search-bar`, `event-meta`, `price-tag`).
     - `organisms/` — standalone functional sections/cards composed of `molecules/` and `atoms/` (e.g., `site-header`, `hero-section`, `event-card`, `site-footer`).
     - `templates/` — full-page layout compositions arranging `organisms/` in wireframe order (e.g., `home-template`).
   - Route/page files stay thin and render the corresponding component from `templates/`.
   - Keep atomic boundaries practical: do not create one-off wrapper components for trivial `div`/`span` elements.

4. **Intercept shadcn's default `/ui` folder**
   - By default, shadcn CLI installs primitives into `<root>/ui/`.
   - Always intercept this so primitives live under `<root>/atoms/`:
     - If `aliases.ui` in `components.json` already points to `atoms`, install normally.
     - Otherwise, after installing (or when reusing existing primitives in `ui/`), move the primitive files from `ui/` into `atoms/` and update any internal cross-primitive imports (e.g., `@/components/ui/button` -> `@/components/atoms/button`) so `molecules/`, `organisms/`, and `templates/` import atoms exclusively from `atoms/`.
     - Do not alter theme, style, or token settings in `components.json`.

5. **Wireframe fidelity & UI restraint**
   - Match the wireframe's information architecture, section order, grouping, hierarchy, and copy.
   - If a wireframe and a written brief conflict on structure or copy, follow the wireframe unless the user specifies otherwise; ask briefly only if the conflict is critical.
   - Implement genuine responsive layouts (desktop, tablet, mobile) — stack columns, collapse navigation (e.g., `Sheet`), adapt grids, and prevent horizontal overflow.
   - Avoid dead interactive controls: wire lightweight local UI interactions (e.g., search/filter, modal preview, drawer toggle) without inventing backend logic or out-of-scope flows.
   - Use semantic HTML, accessible labels, and visible focus states.

## Workflow

1. **Discover**
   - Inspect `components.json`, global CSS tokens, icon library, and the project's component root.
   - Check existing primitives in `atoms/` (or `ui/`).
2. **Analyze Wireframe**
   - Break the screen into regions, repeated patterns, interactive controls, and responsive behavior.
   - Map each element to `atoms`, `molecules`, `organisms`, and `templates`.
3. **Prepare Atoms**
   - Install any needed shadcn primitives via CLI.
   - Intercept `/ui` output into `atoms/` and fix internal imports.
   - Inspect each primitive's actual exports and prop API.
4. **Compose Upward**
   - Build `atoms/` -> `molecules/` -> `organisms/` -> `templates/`.
   - Connect the `template` to the target page/route entry point.
