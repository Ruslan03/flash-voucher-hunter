---
name: ui-slicing
description: Implement UI from design specifications using atomic design and separated components, including styling, responsive behavior, and interactions.
---

## Execution Strategy

Before any code change, read and apply the [TDD skill](../tdd/SKILL.md). Use its Red → Green → Refactor cycle throughout this workflow, not only during final verification.

Implement designs with separated presentation components and atomic design where useful. Reuse existing components and styles before introducing new abstractions.

## Workflow

1. Read UI tasks in the execution plan, designs, and repository components/styles. For Figma, follow applicable Figma skills before using related tools.
2. Read the [atomic design rules](references/atomic-design.md) before mapping and separating components. Use these rules to determine levels, responsibilities, and composition direction.
3. Extract components with distinct responsibilities, interactions, or reuse into separate files. Use the FDD structure: shared, feature-neutral components in `src/components/`; feature-specific components in `src/features/<feature-slug>/presentation/components/`. Reuse existing working components without migrating unrelated code.
4. Implement layout, responsive behavior, consistent styles, and interactions using props/callbacks and view models agreed with API integration.
5. Provide relevant loading/empty/error/success states. If the API is not ready, use fixtures with the same data shape and record their use in the plan.
6. Check relevant viewports and keyboard interactions when a browser is available; run appropriate code checks. Record results or limitations through `document`.

## Rules & Constraints

- Follow [references/atomic-design.md](references/atomic-design.md) as the slicing rules. Preserve repository folder conventions without forcing every atomic design level.
- Presentation components must not make HTTP requests or import infrastructure repositories. Fetch data in routes/containers through use cases.
- Use semantic HTML, input labels, visible focus, and accessible names for icon controls.
- In Next.js, use Client Components only where interaction/browser APIs are needed. Do not send secrets to the client.
- If designs are incomplete, follow the closest existing pattern and document assumptions affecting acceptance criteria.

## Completion Criteria

- TDD verification evidence is recorded according to the `tdd` skill, including any blocked or unperformed checks.
- The UI matches available specifications, and components have clear responsibilities.
- Props/callbacks are ready for API integration; required states and interactions work.
- Visual/interaction verification results and fixture usage are documented; completing the UI does not establish API integration.
