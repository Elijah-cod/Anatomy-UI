# Anatomy-UI

Anatomy-UI is a **headless React UI foundation**: it ships **behavior, state, and accessibility** while leaving **styling to the consumer**.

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

## Roadmap (Primitives)

These primitives will be implemented with strong a11y and test coverage:

- **Modal**: portal + focus trap + dismissal policy
- **Accordion**: single/multi open modes, roving focus for triggers
- **Tooltip**: hover/focus state machine, positioning and viewport collision handling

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

