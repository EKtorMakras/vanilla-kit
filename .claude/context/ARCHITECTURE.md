# Architecture

`scss/_index.scss` is the public Sass API. Each topic lives in a flat partial.
`scss/_config.scss` exposes a few !default tokens. Configure before importing tools.
No styles dispatcher, class generator, automatic reset or built-in palette.

`src/index.js` exports the nine existing JS utility families. Subpath imports select a family.
Chroma.js supports color math; Day.js supports dates. They are runtime dependencies.
Date setup installs relativeTime and Greek locale; formatting uses instance locale.
The retained color helpers use --clr-* variables and explicit clearCssVariableCache after theme changes.

`playground/` is a Vite app acting as a consumer. Its CSS never enters the package.
`pnpm build` builds this demo, not a precompiled Sass library. Package files are SCSS and ESM source.
`pnpm pack` produces a local installable archive. No bundling step is needed for source exports.

Scope: this is a new, deliberately smaller SCSS API, not a drop-in migration of the Big starter.
All nine JS utility families were ported; older Sass APIs, palettes, class generators,
app-specific layouts and default components stay in the original starter.
The original starter and company repositories are unchanged.

From Core UI we adopt curated exports, package boundaries, a consumer playground,
code style and a check-before-release flow. We do not copy company source, registry config,
Docker, Storybook, release bots or monorepo infrastructure.

Before a future public release choose the final package name/license, review the API,
remove private:true deliberately, and tag a version. Never edit installed node_modules.
