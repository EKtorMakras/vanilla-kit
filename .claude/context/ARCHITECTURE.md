# Architecture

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

Scope: a simplified API distilled from the Big starter, not a drop-in migration (see docs/SCSS_REORG_PLAN.md).
The JS utility families of the starter were ported; class generators and app-specific layouts
(header, nav, sidebar, footer) stay in the original starter.
The original starter and company repositories are unchanged.

From Core UI we adopt curated exports, package boundaries, a consumer playground,
code style and a check-before-release flow. We do not copy company source, registry config,
Docker, Storybook, release bots or monorepo infrastructure.

Before a future public release choose the final package name/license, review the API,
remove private:true deliberately, and tag a version. Never edit installed node_modules.
