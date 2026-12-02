---
name: ui-slicing
description: Implement UI from design specifications using atomic design and separated components, including styling, responsive behavior, interactions, and stable element IDs for automation.
---

## Execution Strategy

Before any code change, read and apply the [TDD skill](../tdd/SKILL.md). Use its Red → Green → Refactor cycle throughout this workflow, not only during final verification.

Implement designs with separated presentation components and atomic design where useful. Reuse existing components and styles before introducing new abstractions.

## Workflow

1. Read UI tasks in the execution plan, designs, and repository components/styles. For Figma, follow applicable Figma skills before using related tools.
2. Read the [atomic design rules](references/atomic-design.md) before mapping and separating components. Use these rules to determine levels, responsibilities, and composition direction.
3. Extract components with distinct responsibilities, interactions, or reuse into separate files. Use the FDD structure: shared, feature-neutral components in `src/components/`; feature-specific components in `src/features/<feature-slug>/presentation/components/`. Reuse existing working components without migrating unrelated code.
4. Implement layout, responsive behavior, consistent styles, and interactions using props/callbacks and view models agreed with API integration.
5. Assign unique, stable HTML `id` attributes using the automation rules below. Pass IDs through shared components to the intended DOM element.
6. Provide relevant loading/empty/error/success states. If the API is not ready, use fixtures with the same data shape and record their use in the plan.
7. Check relevant viewports, keyboard interactions, ID uniqueness and automation targets when a browser is available; run appropriate code checks. Record results or limitations through `document`.

## Element IDs for Automation

- Require explicit HTML `id` attributes on page/section roots, interactive controls
  (buttons, links, inputs, selects and tabs), repeated item roots, dialogs and
  meaningful state/output containers (loading, empty, feedback, results and QR).
  Decorative wrappers, icons and every individual text node do not need IDs.
- Use predictable kebab-case names: `<feature>-<section>-<element>`, for example
  `voucher-detail-promotion-section`, `voucher-detail-claim-button` and
  `voucher-discovery-search-input`. Names must remain stable when copy, locale,
  styling, loading state or component internals change.
- Keep each ID unique across the complete rendered document, including hidden DOM,
  portals and responsive variants. If desktop and mobile exist simultaneously,
  add an instance suffix such as `voucher-detail-claim-button-desktop` and
  `voucher-detail-claim-button-mobile`. If one node serves both layouts, keep one ID.
- For lists, derive IDs from a stable, non-sensitive resource key, for example
  `voucher-discovery-campaign-C-1001` and
  `voucher-discovery-campaign-C-1001-detail-link`. Include section/instance context
  when the same resource appears more than once. Do not use list indexes, translated
  text, timestamps, random values or voucher secrets as automation IDs.
- Shared components accept and forward `id` to the actual interactive/root DOM
  element. The feature/caller supplies contextual IDs; shared atoms must not
  hardcode a single ID reused by every instance. Composite components expose
  explicit child IDs or derive them from a caller-supplied stable ID prefix.
- Keep a control's ID stable across its loading/success/error states. Changing
  a button label from Claim to Claiming must not change its automation selector.
- Use explicit stable IDs for automation targets. React `useId` may still generate
  accessibility relationships when useful, but do not rely on its generated values
  as selectors. `data-testid`, classes and accessible names do not replace the
  required HTML IDs; maintain semantic HTML and accessibility alongside them.
- Verify targeted elements can be located by ID and no duplicate IDs are rendered.
  Check the relevant responsive layouts and repeated instances. Reuse appropriate
  existing UI/smoke checks; report browser verification as unperformed if unavailable.

```tsx
<Button
  id="voucher-detail-claim-button-desktop"
  disabled={claiming}
  onClick={onClaim}
>
  {claiming ? "Claiming..." : "Claim voucher"}
</Button>
```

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
- Automation targets have stable, unique HTML IDs, including repeated and responsive instances; shared components forward supplied IDs.
- Visual/interaction verification results and fixture usage are documented; completing the UI does not establish API integration.
