# Anatomy-UI

Anatomy-UI is a **headless React UI foundation**: it ships **behavior, state, and accessibility** while leaving **styling to the consumer**.

[Live demo](https://anatomy-ui.vercel.app) · [Repository](https://github.com/Elijah-cod/Anatomy-UI)

## Goals

- **Headless philosophy**: no opinions about CSS, tokens, or visual design.
- **Accessibility first**: keyboard navigation, ARIA wiring, and focus management are features.
- **Composable architecture**: primitives that can be assembled into product-specific components.
- **Engineering quality**: tests (Vitest + RTL), Storybook docs, and coverage targets.

## What “Headless” Means Here

Instead of exporting “a pretty Modal”, we export the *modal brain*:

- Portals to avoid `overflow: hidden` clipping
- Focus trap + initial focus
- `role="dialog"` / `aria-modal`
- Escape / overlay click dismissal policies

You provide the skin:

- Layout wrappers
- Animation
- Theme styles

## Packages / Structure

This repository currently ships a single library build:

- `src/primitives/`: public headless components/hooks (exported from `src/index.ts`)
- `src/test/`: test setup + shared helpers
- `.storybook/`: Storybook configuration and playground

## Scripts

- **dev**: run Vite dev server
- **build**: library build + type declarations
- **typecheck**: TypeScript check
- **test / test:run**: Vitest (watch / CI)
- **test:coverage**: coverage with 80% thresholds
- **storybook**: run Storybook locally
- **storybook:build**: build static Storybook

## Primitives (Current)

### Modal

Contract highlights:

- **Portal**: content is rendered under `document.body` via `Modal.Portal` by default
- **A11y**: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`
- **Keyboard**: Escape closes by default
- **Focus**: initial focus moves into the dialog; Tab is **trapped**; focus returns to the trigger when closed

Example:

```tsx
import { Modal } from "anatomy-ui";

export function Example() {
  return (
    <Modal.Root>
      <Modal.Trigger>Open</Modal.Trigger>

      <Modal.Portal>
        <Modal.Overlay className="overlay">
          <Modal.Content className="content">
            <Modal.Title>Dialog title</Modal.Title>
            <Modal.Description>Dialog description</Modal.Description>
            <button>First action</button>
            <Modal.Close>Close</Modal.Close>
          </Modal.Content>
        </Modal.Overlay>
      </Modal.Portal>
    </Modal.Root>
  );
}
```

### Accordion

Contract highlights:

- **Modes**: `type="single"` (default) or `type="multiple"`
- **A11y**: trigger uses `aria-expanded` + `aria-controls`, content uses `role="region"` + `aria-labelledby`
- **Keyboard**: Enter/Space toggles; ArrowUp/ArrowDown move focus; Home/End jump

Example:

```tsx
import { Accordion } from "anatomy-ui";

export function Example() {
  return (
    <Accordion.Root type="single">
      <Accordion.Item value="one">
        <Accordion.Header>
          <Accordion.Trigger>Section one</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content>Panel one</Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  );
}
```

### Tooltip

Contract highlights:

- **State**: opens on hover (after `openDelayMs`) and on focus (immediately)
- **Delays**: closes after `closeDelayMs` on pointer leave / blur
- **A11y**: content uses `role="tooltip"`, trigger uses `aria-describedby` while open
- **Positioning**: fixed-positioned using `getBoundingClientRect()` with basic viewport collision flipping

Example:

```tsx
import { Tooltip } from "anatomy-ui";

export function Example() {
  return (
    <Tooltip.Root openDelayMs={300} closeDelayMs={200} placement="top">
      <Tooltip.Trigger>Hover or focus</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content className="tooltip">Helpful text</Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
```

## Tooling

### Testing (Vitest + RTL)

We test **interactions and accessibility contracts**, not just rendering.

Examples we aim to cover:

- Modal closes on **Escape**
- Focus is **trapped** within an open dialog
- Accordion trigger updates `aria-expanded`
- Tooltip responds to **hover and focus**, with delays

### Storybook (Documentation + Sandbox)

Storybook is used to:

- View primitives in isolation
- Provide prop controls as a live playground
- Document expected accessibility behavior

## Implementation Status

The current library implements and tests:

- **Modal**: portal + focus trap + dismissal policy
- **Accordion**: single/multi open modes, roving focus for triggers
- **Tooltip**: hover/focus state machine, positioning and viewport collision handling

Before a stable package release, the remaining work is to document the complete public API, define browser support and versioning policy, and publish the library through a package registry.

## Contributing

1. Install dependencies:

```bash
npm install
```

2. Run tests:

```bash
npm test
```

3. Run Storybook:

```bash
npm run storybook
```
