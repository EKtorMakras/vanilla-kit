# Architecture

Diagrams, the folder dependency table and the config → CSS flow are in `docs/ARCHITECTURE.md`; update it when an
`@use` or `@forward` between folders changes. Below are only the rules for changing code.

`src/scss/_index.scss` is the public Sass API. Each topic is a folder whose `_index.scss` forwards only its
`_public.scss`; topic helpers live in `_internal.scss` and generic shared helpers in `utils/`.
`src/scss/config/` holds every !default setting; configure it with `@use … with (…)` on the first import.
`package.json` exports each public topic explicitly, so `utils/` and `*/_internal.scss` cannot be imported.
Tokens, palettes and themes are emitted only by an explicit `@include theme` (or `properties`). Accessors return `var(--x, fallback)`.
`src/scss/palettes/` is opt-in and not forwarded. No class generator, automatic reset or lookup layers
(prefix/default maps, `get-*` functions).

`src/js/index.js` is the single JS barrel for the utility families; there are no per-family subpath exports.
`sideEffects: false` lets bundlers drop unused utilities from the barrel.
Chroma.js supports color math; Day.js supports dates. They are runtime dependencies.
Date setup installs relativeTime and Greek locale; formatting uses instance locale.
The retained color helpers use --clr-* variables and explicit clearCssVariableCache after theme changes.

`playground/` is a Vite app acting as a consumer. Its CSS never enters the package.
`pnpm build` builds this demo, not a precompiled Sass library. Package files are SCSS and ESM source.
`pnpm pack` produces a local installable archive. No bundling step is needed for source exports.

Scope: a small API. Class generators and app-specific layouts (header, nav, sidebar, footer) belong in the consuming
app, not in the library.

Before a future public release choose the final package name/license, review the API,
remove private:true deliberately, and tag a version. Never edit installed node_modules.
