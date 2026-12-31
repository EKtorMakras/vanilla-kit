# JavaScript guide

Notes on the JS utilities. [INDEX.md](INDEX.md) lists every export; each one's arguments and examples are in the
JSDoc comment above it.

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
- `createLogger("App", { catchErrors: true })` returns `log.info/warn/error…` with colored labels; the console
  links to the calling line. Debug and trace print only in development.
- Storage helpers let browser/JSON errors reach the caller.
- `createHtmlElement` accepts trusted HTML only. `sanitizeInput` escapes text for text nodes; it is not
  a general HTML sanitizer.
- Validation errors throw with the function name.
- Fetch helpers never throw; they return `{ data, error }`. An HTTP error has `error.status` and `error.data` (the
  server's answer, JSON or text), a timeout is `Error("Request timed out")`, and an empty answer (`204`) is
  `data: null`.
- `createThemeSwitcher` takes the names of `$themes`. Without a stored choice it picks `dark` or `light` from the
  system preference when they exist, else the first theme. Use a `storageKey` per app (apps on one localhost share
  storage). `initTheme()` applies without storing, `setTheme()` throws for unknown names, and each change fires
  `themechange` with `detail: { theme }`.
