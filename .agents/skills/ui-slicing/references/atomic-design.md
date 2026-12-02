# Atomic Design Rules

Required reference for mapping designs and defining component boundaries when running `ui-slicing`. Atomic design defines responsibilities and composition; folder structure follows repository conventions.

## Levels and Responsibilities

| Level | Responsibility | Examples | Constraints |
| --- | --- | --- | --- |
| Atom | Basic UI element with one visual or interaction function | Button, Input, Badge, Spinner | Unaware of features, repositories, or business rules. |
| Molecule | Combination of basic elements for one small UI task | SearchField, FormField, PriceLabel | Receives values/status/callbacks through props; does not orchestrate a whole page. |
| Organism | Meaningful feature section with its own UI behavior | ProductTable, VoucherCard, CheckoutForm | May manage local interaction state; receives business data and actions through props/callbacks. |
| Template | Layout or slot arrangement without concrete feature data | DashboardLayout, TwoColumnLayout | Controls placement and responsive layout; does not fetch data or execute use cases. |
| Page/container | Screen composition with data and feature wiring | Catalog page, checkout page | Calls use cases and passes view models to presentation components. The composition root may assemble dependencies. |

Determine levels by responsibility, not file size or element count. Not every feature needs every level.

## Component Separation Rules

1. Read the design from screen to feature sections, then control groups and basic elements. Look for existing components before creating new ones.
2. Extract a separate file when a section has a clear UI responsibility, its own interaction/local state, repeated use, or makes its parent hard to read. Feature-specific components do not need to wait for a second use.
3. Keep simple markup in the parent when extraction would only create a wrapper without responsibility. Do not create a component for every `div`, text element, or separator.
4. Focus each file on one main exported component. Small helpers used only by that component may remain local.
5. Shared atoms and molecules must be feature-neutral. Keep business labels, feature-specific formatting, and eligibility rules in the appropriate layer or feature component.
6. Use props expressing UI needs: value, items/view model, status, disabled, and callbacks such as `onSubmit`. Do not pass entire API responses or repository objects to presentation components.
7. Keep local interaction state in the nearest component that needs it. Lift shared state to the nearest common parent; do not add global state solely to connect components.

## Automation IDs

Follow the element-ID rules in [the slicing skill](../SKILL.md#element-ids-for-automation).
Shared atoms forward caller-supplied IDs to the real DOM control. Molecules,
organisms and page sections use contextual ID prefixes so repeated instances and
simultaneously rendered responsive variants never duplicate IDs. Preserve IDs
when extracting or reorganizing components unless a documented collision requires
changing them.

## Composition Direction

- Pages/containers compose templates and organisms; organisms compose molecules or atoms; molecules compose atoms. Skip levels when unnecessary.
- Atoms must not import molecules, organisms, templates, or pages; molecules must not import organisms/templates/pages. Avoid circular imports and shared components depending on specific features.
- Components at the same level may compose each other when responsibilities remain clear and dependencies are acyclic.
- Keep HTTP, repositories, and use case orchestration outside presentation components. UI actions call callbacks supplied by the container.

## Placement and Naming

- Follow the FDD structure for new code: shared, feature-neutral components in `src/components/`, feature-specific components in `src/features/<feature-slug>/presentation/components/`, and routes/pages in `src/app/`. Reuse existing working components without migrating unrelated code.
- Do not create `atoms/`, `molecules/`, `organisms/`, or `templates/` folders if the repository does not use them. Do not move existing components solely to match classifications.
- Use PascalCase component names and repository filename conventions, currently kebab-case. Choose responsibility names such as `SearchField`, rather than level names such as `SearchMolecule`.
- Reuse available styles/tokens. Use variant props for visual differences with the same semantics; separate components when responsibilities differ.

## Catalog Slicing Example

- Atom: `Button`, `Input`, `Badge` when unavailable and actually needed.
- Molecule: `SearchField` combines an input and search action through props/callbacks.
- Organism: `ProductTable` receives product items, status, and interaction callbacks.
- Template: reuse the existing layout; create a new one only when the layout arrangement needs separation or reuse.
- Page/container: fetches data through use cases, prepares view models, and connects state and callbacks to UI components.

## Slicing Review

- Each component has a clear responsibility and an appropriate level.
- There are no reversed dependencies, HTTP requests in presentation components, or raw DTOs leaking into the UI.
- There are no duplicates of available components or wrappers without purpose.
- Loading, empty, error, success, responsive layout, and accessibility remain handled as required after separation.
