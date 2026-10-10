# Code style

Adapted from DRAXIS Core UI's clarity-first conventions for vanilla JS and SCSS.

- Prefer readable names, early returns and explicit dependencies.
- Four spaces, double quotes, semicolons, LF, 120 columns; Prettier owns formatting.
- ESLint owns correctness. No Vue, framework, Docker or monorepo rules.
- One file per cohesive utility group. Split only when size or reuse justifies it.
- Plain ESM with explicit `.js` extensions and relative internal imports. No consumer aliases.
- Imports must not access the DOM. Browser-only work happens inside functions.
- Document behavior, units, null/error handling and non-obvious constraints.
- Use section comments only for meaningful groups, not every short function.
- SCSS uses namespaced `@use`, modern Sass modules and keyword arguments for longer mixin calls.
- Public SCSS contains definitions only. No global selectors, resets, fonts or generated classes.
- Consumer selectors, palette, theme and component variants belong to the consumer.
- Keep button/surface helpers small; avoid wrappers that merely rename every CSS property.
- Use ordinary CSS after a mixin for one-off styles. Avoid building a configuration language.
- Test API boundaries, failures and regressions. No tests that merely mirror implementation.
