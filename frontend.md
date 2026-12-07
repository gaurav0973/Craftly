# Craftly design system

Craftly uses [ChaiUI](https://ui.chaicode.com). The websites it generates follow the same look (see `lib/prompt.ts`).

## Principles

- Dark is the default, light is supported.
- Premium comes from restraint: near-black, white type, one cream accent, warm hairlines, very little orange.
- One central element in a hero. No floating or tilted decorations.

## Where things live

| What | Where |
| --- | --- |
| Colour tokens and utilities | `app/globals.css` |
| ChaiUI components | `components/`, `components/ui/` |
| Wordmark | `components/brand.tsx` |
| Registry config | `components.json` |
| Design rules for generated sites | `lib/prompt.ts` |
| Base CSS written into generated sites | `lib/chai-starter.ts` |

Prefer a registry component over writing one: `npx shadcn@latest add @chaiui/<name>`.

## Colour

- Use the tokens (`background`, `foreground`, `muted-foreground`, `card-edge`, `highlight`), not raw hex values.
- Orange is never a fill. It appears only in the wordmark, link hovers, the badge glint, the footer hairline and the active segment of a segmented control.
- Green, red and yellow show meaning, as text or a thin outline.

## Type

- Manrope for text, Montserrat for card titles and the highlight phrase, Onest for the wordmark, Geist Mono for code.
- At most one highlight phrase per paragraph.

## Components

- One solid button per screen, for the main action. Card buttons use the soft default.
- Cards have a warm hairline border and no shadow.
- Destructive actions use a confirm dialog that starts focus on the safe choice.

## Keyboard and accessibility

- Every action works from the keyboard, with a visible focus state.
- Keep the skip link and give each page `<main id="main" tabIndex={-1}>`.
- When a focused element is removed, move focus somewhere sensible.
- Icon-only buttons have an `aria-label`, form fields have labels, motion respects `prefers-reduced-motion`.

## Copy

Sentence case, plain and friendly, no em dashes. Capitals only for data labels such as table headings.
