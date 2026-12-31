# Architecture

How the SCSS side fits together. In one sentence: **`config` holds the values, `tokens` and `theme` turn them into
CSS variables, and the other topics write rules that read those variables.**

## Who depends on whom

`A → B` means "A loads B" (`@use`). Everything your project sees comes through `src/scss/_index.scss`.

```mermaid
%%{init: {'themeVariables': {'fontSize': '20px', 'lineColor': '#6e7f99'}, 'flowchart': {'nodeSpacing': 70, 'rankSpacing': 80, 'wrappingWidth': 400}}}%%
flowchart TD
  P["   Your project   "]
  S("   Themed topics   <br/><small>components · forms · social<br/>typography · decoration · accessibility</small>")
  O("   Plain topics   <br/><small>layout · reset · animation<br/>media · assets</small>")
  TH("   theme   <br/><small>colors → CSS variables</small>")
  TK("   tokens   <br/><small>sizes etc. → CSS variables</small>")
  H("   color · units   <br/><small>pure math</small>")
  C["   config   <br/><small>every value, all !default</small>"]
  U("   utils   <br/><small>internal helpers</small>")

  P --> S
  P --> O
  S --> TH
  S --> TK
  S --> H
  O --> TK
  O --> H
  TH --> TK
  TH --> H
  TK --> C
  H --> C
  C --> U

  classDef actor fill:#1565C0,stroke:#0D47A1,color:#ffffff,stroke-width:2px
  classDef composable fill:#00838F,stroke:#004D40,color:#ffffff,stroke-width:2px
  classDef constants fill:#424242,stroke:#212121,color:#ffffff,stroke-width:2px
  class P actor
  class S,O,TH,TK,H,U composable
  class C constants
```

The diagram groups folders, and leaves out most arrows to `config` and `utils`. The exact imports are
[in the table below](#exact-imports).

## From your settings to CSS

```mermaid
%%{init: {'themeVariables': {'fontSize': '20px', 'lineColor': '#6e7f99'}, 'themeCSS': '.edgeLabel, .edgeLabel p {background-color: #37474F; color: #ffffff} .edgeLabel p {padding: 6px 0}', 'flowchart': {'nodeSpacing': 70, 'rankSpacing': 80, 'wrappingWidth': 400}}}%%
flowchart TD
  SET["   your _settings.scss   <br/><small>@forward … with (…)</small>"]
  CFG["   config   <br/><small>defaults + your overrides</small>"]
  TH[/"   @include kit.theme   "\]
  MX[/"   @include kit.btn(accent)   "\]
  ROOT["   :root variables   <br/><small>--clr-* · --space-* · --radius-*</small>"]
  RULE["   your .cta rule   <br/><small>background: var(--clr-accent)</small>"]

  SET --> CFG
  CFG --> TH
  CFG --> MX
  TH --> ROOT
  MX --> RULE
  ROOT -.->|"&nbsp;&nbsp;&nbsp;read by the browser&nbsp;&nbsp;&nbsp;"| RULE

  classDef constants fill:#424242,stroke:#212121,color:#ffffff,stroke-width:2px
  classDef action fill:#F9A825,stroke:#F57F17,color:#000000,stroke-width:2px
  classDef state fill:#546E7A,stroke:#455A64,color:#ffffff,stroke-width:2px
  class SET,CFG constants
  class TH,MX action
  class ROOT,RULE state
```

- `tokens` and `theme` hold **no values of their own**. They read `config`.
- `@use` alone emits no CSS. Only an `@include` does.
- `kit.theme` writes everything: it calls `tokens.properties`, then adds the palettes and `$themes`.
- Switching `data-theme` changes only the variables. Your rules stay the same.

## The three core folders

| Folder   | Holds                                       | Writes CSS                        | You read it with                 |
| -------- | ------------------------------------------- | --------------------------------- | -------------------------------- |
| `config` | Every setting and its default               | Never                             | `kit.$container`, `with (…)`     |
| `tokens` | Accessors and the token variables           | `kit.properties`                  | `kit.space(4)`, `kit.radius(md)` |
| `theme`  | Palette building, themes, color-name checks | `kit.theme` (includes the tokens) | `kit.color(accent)`              |

`kit.space()` and friends return `var(--name, fallback)`, so they work without the variables. `kit.color()` has no
fallback: it needs `kit.theme`. `color/` is only color math; `kit.color()` lives in `theme/`.

## Exact imports

Built-in `sass:` modules are not listed.

| Folder          | config | utils | units | color | tokens | theme | other           |
| --------------- | :----: | :---: | :---: | :---: | :----: | :---: | --------------- |
| `config`        |        |   ●   |       |       |        |       |                 |
| `utils`         |   ●    |       |       |       |        |       |                 |
| `units`         |   ●    |       |       |       |        |       |                 |
| `color`         |   ●    |       |       |       |        |       |                 |
| `tokens`        |   ●    |   ●   |       |       |        |       |                 |
| `theme`         |   ●    |   ●   |       |   ●   |   ●    |       |                 |
| `media`         |   ●    |       |       |       |        |       |                 |
| `layout`        |   ●    |   ●   |   ●   |       |        |       |                 |
| `reset`         |   ●    |       |   ●   |       |        |       |                 |
| `animation`     |        |   ●   |   ●   |       |   ●    |       |                 |
| `assets`        |   ●    |   ●   |       |       |        |       |                 |
| `accessibility` |   ●    |       |       |       |        |   ●   |                 |
| `typography`    |        |       |       |       |   ●    |   ●   |                 |
| `decoration`    |        |   ●   |   ●   |       |   ●    |   ●   | `assets`        |
| `components`    |   ●    |   ●   |   ●   |       |   ●    |   ●   | `accessibility` |
| `forms`         |   ●    |       |       |       |   ●    |   ●   | `accessibility` |
| `social`        |   ●    |   ●   |       |       |   ●    |   ●   |                 |

- `config` and `utils` point at each other, but not in a loop: `config` loads `utils/maps`, `utils/prefixes` loads
  `config`.
- The "theme" column is mostly `theme/_internal.scss` (color-name arguments such as `btn(accent)`).
- `palettes/` loads nothing and is not forwarded: your project opts in.

## Inside a topic

```text
<topic>/_index.scss      forwards _public.scss only
<topic>/_public.scss     what your project can call
<topic>/_internal.scss   helpers, not exported by the package
```

## JavaScript

Separate from the SCSS. `src/js/index.js` re-exports every `utils/<family>/`. Between families there are two links:
`theme → colors` (clears the color cache) and `arrays → numbers`. `colors` uses `chroma-js`, `dates` uses `dayjs`.
The two sides meet only at runtime, through the CSS variables.
