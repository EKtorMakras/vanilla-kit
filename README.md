# Vanilla Kit

A small personal SCSS + vanilla JavaScript library. The mixins provide the tools;
the consumer project owns the classes and the design.

## Getting started

Node 24 (`nvm use`) and pnpm 10.28.2:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the Vite URL. The playground shows buttons, layout, tokens, social icons, theming and JS utilities.
`pnpm check` runs lint, formatting, tests and a production build.
`pnpm build` builds the playground into `dist/`; `pnpm preview` serves it.

## Which file do I change?

| I want to…                             | File                                                   |
| -------------------------------------- | ------------------------------------------------------ |
| Change defaults (breakpoints, tokens…) | `scss/config/_public.scss`                             |
| Find an SCSS tool                      | `scss/<topic>/_public.scss` (see the API table below)  |
| Configure the example as a consumer    | `playground/_theme.scss`                               |
| Write my own buttons/cards             | `playground/style.scss`                                |
| Add a JavaScript utility               | `src/js/utils/<group>/`, export from `src/js/index.js` |
| Read the AI / code style instructions  | `CLAUDE.md`, `.claude/context/`                        |
| See every export with its arguments    | `docs/API.md` (copy it into consumer projects)         |

## SCSS in a consumer

The package ships SCSS source, not compiled CSS. The consumer's Vite/Sass compiles it together
with its own styles, so configuration applies to the whole build.

Configure the kit once, in a settings file, and import that file everywhere:

```scss
// styles/_settings.scss: the only place the kit is configured
@forward "@emakras/vanilla-kit/scss" with (
    $container: 80rem,

    // Palette: each color becomes --clr-<name>-50…950, --clr-<name> and readable -fg colors.
    $colors: (
            primary: #7357e8,
            neutral: #6b6878,
        ),

    // Semantic colors. First theme = default (:root); others apply with [data-theme="<name>"].
    // Values: a color, a palette token (neutral-900) or any CSS value.
    $themes: (
            light: (
                bg: #f5f4f0,
                text: neutral-900,
                accent: primary-500,
                accent-fg: primary-500-fg,
            ),
            dark: (
                primary: #a594f9,
                bg: #17161c,
                text: neutral-50,
                accent: primary-500,
                accent-fg: primary-500-fg,
            ),
        )
);
```

```scss
// styles/style.scss
@use "settings" as kit;

@include kit.reset; // optional modern reset, inside @layer reset so your styles always win
@include kit.theme; // tokens, palettes and themes as CSS variables

.card {
    background: kit.color(bg); // var(--clr-bg); unknown names are a compile error
    color: kit.color(text);
}

.cta {
    @include kit.btn(accent, $size: lg); // var(--clr-accent) + var(--clr-accent-fg)
}

.products {
    @include kit.grid(18rem, kit.space(6), $max-columns: 4);
}
```

- No `@use` emits CSS on its own; without an `@include` there are no classes.
- A theme that sets a palette name (`dark: (primary: #a594f9)`) re-tints that whole scale for the theme.
- Any number of themes works; switch with `document.documentElement.dataset.theme = "sepia"`. Add
  `color-scheme: light | dark` to a theme so scrollbars and form controls match (automatic for themes named light/dark).
- Status colors (`success`, `warning`, `error`, `info` from `$status-colors`) are palettes too: `--clr-success-50…950`
  and `-fg` colors. Replace one in `$colors` (`error: #b00020`) and change it per theme like primary (`dark: (success: #66bb6a)`).
- Variable prefixes (`clr`, `space`, `radius`…) are configured in `$prefixes`; `kit.color()` and the accessors follow them.
- The settings file must be the first place the kit is loaded, otherwise Sass refuses the configuration.
- Overriding a map (e.g. `$breakpoints`) replaces the whole map, so list every key.
- A single topic can be loaded too: `@use "@emakras/vanilla-kit/scss/layout"`.
- Standalone Sass CLI: `sass --pkg-importer=node` and `@use "pkg:@emakras/vanilla-kit" as kit`.

### Tokens

`kit.theme` (or `kit.properties` for tokens only) emits `--space-1…16`, `--radius-*`, `--shadow-*`, `--fs-*`, `--fw-*`, `--duration-*`,
`--ease-*`, `--z-*`, `--container` and `--gutter`.
Accessors return `var(--name, fallback)`, so they work even without `properties`.
An unknown key is a compile error that lists the available keys. Sizes assume a 16px root.

### Button colors

| You pass                               | Hover                         | Text                         |
| -------------------------------------- | ----------------------------- | ---------------------------- |
| A Sass color (`#7357e8`)               | `shade()` at compile time     | `fg-color()` (WCAG contrast) |
| A color name (`primary-500`, `accent`) | `color-mix()` on the variable | `var(--clr-primary-500-fg)`  |
| Any other value (`var(--accent)`)      | `color-mix()`                 | pass it yourself (`$text`)   |

### Social icons

`social-icon` styles a round link with official brand colors. It works with icon fonts inside `<i>`
(the Instagram gradient needs one) and with SVGs that use `currentColor`. The playground uses
[Material Design Icons](https://pictogrammers.com/library/mdi/) (`@mdi/font`) as a dev dependency.

### Tailwind palette (optional)

The full Tailwind v3.4 palette (22 hues, 50–950) as ready-made scales. Register all of it or only the hues you need,
next to your own colors; the exact Tailwind values are kept and every step gets a readable `-fg` color.

```scss
// styles/_settings.scss
@use "sass:map";
@use "@emakras/vanilla-kit/scss/palettes/tailwind";

@forward "@emakras/vanilla-kit/scss" with (
    $colors: map.merge(
            tailwind.$colors,
            (
                primary: #7357e8,
            )
        ),
    // or (primary: …, slate: map.get(tailwind.$colors, slate))
    $themes: (
            light: (
                surface: slate-50,
                text: slate-900,
                accent: primary-500,
            ),
        )
);
```

Every palette under `scss/palettes/` has the same shape, so several can be combined. Pass a list to `$colors`:
the maps are merged in order, and a hue defined twice fails the build instead of silently replacing the other one.

```scss
@use "sass:map";
@use "@emakras/vanilla-kit/scss/palettes/tailwind";
// @use "@emakras/vanilla-kit/scss/palettes/<another>";

$colors: (
    tailwind.$colors,
    // all hues of one palette
    // (teal: map.get(another.$colors, teal)), // or single hues of another
    (
            primary: #7357e8,
        ) // and your own colors
);
```

To keep two hues with the same name, rename one: `(md-red: map.get(another.$colors, red))`.

A `$themes` value shaped like a palette token (`slate-50`, `primary-500-fg`) must exist in `$colors`; otherwise the build
fails instead of emitting invalid CSS.

## Public Sass API

| Topic         | Functions / mixins                                                                                                                                                                |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `config/`     | every `!default`: `$breakpoints`, `$space-unit`, `$radius-scale`, `$shadows`, `$font-sizes`, `$button-sizes`, `$social-colors`…                                                   |
| `units/`      | `rem(24px)`, `em(24px, $base)`, `strip-unit(3rem)`                                                                                                                                |
| `color/`      | `tint`, `shade`, `luminance`, `contrast`, `fg-color`, `color-scale`, `color-tokens`                                                                                               |
| `tokens/`     | `properties`, `custom-properties(map, prefix)`, `space(n)`, `radius`, `shadow`, `fs`, `fw`, `duration`, `ease`, `z`                                                               |
| `theme/`      | `theme` (emits tokens, `$colors` palettes and `$themes`), `color(name)`                                                                                                           |
| `media/`      | `respond(md)`, `respond-below(md)`, `respond-between(sm, lg)`, `reduced-motion`, `hover`                                                                                          |
| `layout/`     | `flex`, `stack`, `cluster`, `grid($min, $gap, $max-columns)`, `columns($count: 12)`, `span($count, $start)`, `container`, `center(grid\|flex\|absolute)`, `full-bleed`, `section` |
| `a11y/`       | `focus-ring`, `visually-hidden`                                                                                                                                                   |
| `reset/`      | `reset($layer: reset)`: opt-in modern reset, emitted only where you include it                                                                                                    |
| `typography/` | `truncate($lines)`, `link-underline`                                                                                                                                              |
| `decoration/` | `gradient`, `stripes`, `triangle`, `scrollbar`, `bg-image`, `overlay`, `transition`                                                                                               |
| `assets/`     | `asset`, `image-path`, `icon-path`, `svg-url`                                                                                                                                     |
| `components/` | `btn($color, $variant: filled\|outlined, $size)`, `btn-size`, `surface`, `card`                                                                                                   |
| `social/`     | `social-icon($name, $size, $official, $official-on-hover)`, `social-color($name)`                                                                                                 |

Don't pass every CSS property through maps. A mixin covers the repeated behavior; write the rest
as ordinary CSS next to it. `aria-disabled` also needs JS to block actions; the mixin only styles it.

## JavaScript

```js
import { arrChunk, formatDate, truncateString } from "@emakras/vanilla-kit";
```

- One barrel export for every family: arrays, numbers, strings, dates, colors, DOM, fetch, storage and general.
  `sideEffects: false` lets bundlers drop what you don't import.
- Browser helpers need a browser when called, never on import.
- Date helpers use Day.js and include the `en` and `el` locales; load others in the consumer.
- Color helpers only read `--clr-*` CSS variables (`getColor`, `getHexColor`, `getRgbColor`, e.g. for
  canvas or charts) and convert with Chroma.js. Palettes and contrast are generated in Sass.
- Color lookups are cached: call `clearCssVariableCache()` after a theme change.
- Storage helpers let browser/JSON errors reach the caller.
- `createHtmlElement` accepts trusted HTML only. `sanitizeInput` escapes text for text nodes; it is not
  a general HTML sanitizer.

## Testing as a real package

```sh
pnpm check
pnpm pack --pack-destination /tmp
# From another project:
pnpm add /tmp/emakras-vanilla-kit-0.3.1.tgz
```

The archive contains only SCSS, JS and package documentation. Vite, the tests and the playground are
development tools; no library build or registry is needed for a local install.
The package stays private. It is distributed from GitHub through version tags, without npm publish.

```sh
pnpm add "git+ssh://git@github.com/EKtorMakras/vanilla-kit.git#v0.3.1"
```

The SCSS API is a simplified version of the Big starter, not a compatible copy. Class generators and the
header/nav/sidebar/footer layouts stay in the Big starter. See `docs/SCSS_REORG_PLAN.md` for what was kept
and removed, and `.claude/context/ARCHITECTURE.md` for the boundaries.
