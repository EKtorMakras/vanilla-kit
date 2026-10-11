# SCSS reorganization

Status: **done** (2026-10-10). Record of what the restructure kept, merged and removed.

## Decisions

1. Ready-made tokens as CSS variables, emitted only by `@include kit.properties`.
2. Tailwind palette as an opt-in module: `src/scss/palettes/_tailwind.scss`.
3. One `btn($color, $variant)` mixin (filled | outlined) plus `btn-size`, configured by two maps instead of ~20 variables.
4. `respond` is mobile-first; `respond-below` / `respond-between` cover the rest.
5. Social icons stay, with official brand colors.
6. Everything else as simple as possible. Lengths assume a 16px root (the old 62.5% scale is gone).

## Structure

One folder per topic (`_index` → `_public`, helpers in `_internal`); shared helpers in `utils/`. No `functions/`, `mixins/`,
`colors/` or `presets/` folders. `internal/` and `palettes/` are not forwarded by `_index.scss`.

```
config/  units/  color/  tokens/  theme/  media/  layout/  accessibility/  reset/  typography/
decoration/  assets/  components/  social/  utils/  palettes/_tailwind
```

## Kept, merged, removed

| Area                       | Result                                                                                                                                                                                                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Colors                     | One implementation of `tint`, `shade`, `luminance`, `contrast`, `fg-color`, `color-scale`, `color-tokens`. Removed the duplicate luminance helpers, `foreground-test`, `resolve-*`, `color-val`, `color-test`, `get-color*`, `is-color-dark`, `adjust-bg-color`.                     |
| Button colors              | Two modes replace `resolve-color`: a Sass color is computed at compile time; a token name maps to `var(--clr-…)` / `var(--clr-…-fg)` with `color-mix()` hover.                                                                                                                       |
| Tokens                     | Plain maps in `_config`: spacing, radius, shadows, font sizes/weights, durations, easings, z-index, status colors. Removed `$PREFIXES`, `$DEFAULTS`, `$THRESHOLDS`, `$TOTAL_STEPS`, all `get-*`, shadow categories, fluid spacing, letter-spacing steps, opacities and sizing steps. |
| Media                      | `respond`, `respond-below`, `respond-between`, `reduced-motion`, `hover`. Replaces `mq-min`, `mq-max`, `mq-min-max`, `break-points` and the max-width `respond`.                                                                                                                     |
| Layout                     | `flex`, `stack`, `cluster`, `grid` (+ `$max-columns` from `responsive-grid`), `container`, `center` (replaces 4 `center-*`), `full-bleed` (was `bust-out`), `section`. Removed `position`, `relative`, `absolute`, `fixed`.                                                          |
| Typography / accessibility | `truncate($lines)` replaces `truncate`, `line-clamp`, `text-ellipsis`. `focus-ring` replaces `focus-state`. One `visually-hidden`. `link-underline` kept.                                                                                                                            |
| Decoration                 | `gradient`, `stripes`, `triangle`, `scrollbar`, `bg-image`, `overlay` (replaces `cover` + `create-overlay`), `transition`. Removed `border`, `outline`, `border-radius`, `dvw`, `dvh`, `themed-content`, `when-is` (plain CSS/Sass covers them).                                     |
| Components                 | `btn*`, `surface`, `card`, `social-icon`, `social-color`. Removed the v0.1 `button`, header, nav, sidebar, footer, and empty logo/modal/input.                                                                                                                                       |
| Helpers                    | `rem`, `em`, `strip-unit`, `asset`, `image-path`, `icon-path`, `svg-url`. Removed `is-*`, `some`, `every`, `call-functions`, `map-list`, `flatten-*`, `join-list`, `str-*`, `to-fixed`, `deg-to-rad`, `map-get-or`.                                                                  |

## Follow-up

- JS colors: `colors.js`, `color-helpers.js` and `palette.js` may duplicate each other the same way.
