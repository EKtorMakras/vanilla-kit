# SCSS guide

How to use the SCSS tools. [INDEX.md](INDEX.md) lists every mixin, function and setting; each one's arguments,
defaults and examples are in the `///` comment above it.

## Setup in a consumer

The package ships SCSS source, not compiled CSS. The consumer's Vite/Sass compiles it together
with its own styles, so configuration applies to the whole build.

Configure the kit once, in a settings file, and import that file everywhere:

```scss
// styles/_settings.scss: the only place the kit is configured
@forward "@emakras/vanilla-kit/scss" with (
    $container: 1200px,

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
    @include kit.grid(28rem, kit.space(6), $max-columns: 4);
}
```

- No `@use` emits CSS on its own; without an `@include` there are no classes. The kit documents every member
  with SassDoc `///` comments: editors such as Some Sass show them on hover, and they never reach the CSS.
- A theme that sets a palette name (`dark: (primary: #a594f9)`) re-tints that whole scale for the theme.
- Any number of themes works; switch with `document.documentElement.dataset.theme = "sepia"`. Add
  `color-scheme: light | dark` to a theme so scrollbars and form controls match (automatic for themes named light/dark).
- Status colors (`success`, `warning`, `error`, `info` from `$status-colors`) are palettes too: `--clr-success-50…950`
  and `-fg` colors. Replace one in `$colors` (`error: #b00020`) and change it per theme like primary (`dark: (success: #66bb6a)`).
- Variable prefixes (`clr`, `space`, `radius`…) are configured in `$prefixes`; `kit.color()` and the accessors follow them.
- The settings file must be the first place the kit is loaded, otherwise Sass refuses the configuration.
- Map settings merge into the defaults: list only what changes (`$breakpoints: (sm: 640px)`, nested maps too);
  `null` removes a key (`(xxl: null)`). `$colors`, `$themes` and `$color-steps` are replaced as a whole.
- A single topic can be loaded too: `@use "@emakras/vanilla-kit/scss/layout"`.
- Standalone Sass CLI: `sass --pkg-importer=node` and `@use "pkg:@emakras/vanilla-kit" as kit`.

## Tokens

`kit.theme` (or `kit.properties` for tokens only) emits `--space-1…16`, `--radius-*`, `--shadow-*`, `--fs-*`, `--fw-*`, `--ff-*`, `--duration-*`,
`--ease-*`, `--z-*`, `--container` and `--gutter`.
Accessors return `var(--name, fallback)`, so they work even without `properties`.
An unknown key is a compile error that lists the available keys. Sizes are designed in px and emitted in rem of `$root-font-size`: 10px by default (1rem = 10px), set by
`kit.reset` as `html { font-size: 62.5% }`. Media queries use em, so they follow the user's font size.

## Colors in mixins

Every mixin argument that takes a color accepts a color name: a palette token (`primary-500`) or a theme key
(`surface`), written the same way. It becomes its CSS variable and follows the active theme; an unknown name fails the
build. Any other CSS value (`var(--brand)`, `#fff`, `currentColor`) is used as given. Use `kit.color(name)` for plain
properties outside a mixin and inside shorthands such as `$border: 1px solid kit.color(line)`.

## Button colors

| You pass                                        | Hover                         | Text                        |
| ----------------------------------------------- | ----------------------------- | --------------------------- |
| A color name (`primary-500`, `accent`)          | `color-mix()` on the variable | `var(--clr-primary-500-fg)` |
| Any other CSS value (`var(--brand)`, `#7357e8`) | `color-mix()`                 | pass it yourself (`$text`)  |

A color name follows the active theme and is checked at compile time: an unknown name, or one without a `-fg`
color and no `$text`, fails the build. To get automatic text for a color, add it to `$colors`.

## Social icons

`social-icon` styles a round link with official brand colors. It works with icon fonts inside `<i>`
(the Instagram gradient needs one) and with SVGs that use `currentColor`. The playground uses
[Material Design Icons](https://pictogrammers.com/library/mdi/) (`@mdi/font`) as a dev dependency.

## Tailwind palette (optional)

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

Every palette under `src/scss/palettes/` has the same shape, so several can be combined. Pass a list to `$colors`:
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

## Forms and dialogs

- Form mixins (`field`, `select`, `checkbox`, `radio`, `switch`) restyle native inputs, which keep working with
  keyboard, forms and screen readers. Sizes are in `em`.
- `dialog` styles a native `<dialog>`; open it with `showModal()` or the JS `openDialog()` / `initDialogs()`. Never
  set `display` on the dialog itself, or it shows while closed. Lay out a wrapper inside it.

## Animations

Include `kit.keyframes` once at the root, then apply `kit.animate(<name>)` anywhere: `fade-in`, `fade-out`,
`slide-up`, `slide-down`, `scale-in`, `spin`, `pulse`, `shake`. The reset turns animations off for reduced motion.

## What stays plain CSS

Don't pass every CSS property through maps. A mixin covers the repeated behavior; write the rest
as ordinary CSS next to it. `aria-disabled` also needs JS to block actions; the mixin only styles it.
