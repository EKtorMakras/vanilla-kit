# Code Style Principles

Code style for this vanilla JavaScript + SCSS package.
Applies to `src/scss/`, `src/js/` and `playground/`. A hook blocks edits there until this file is read.

## Global Coding Principles

### 1. Clarity First

- Prefer readability over cleverness.
- Code must be understandable without external explanation.
- Avoid implicit behavior and hidden side effects.
- Use descriptive naming.
- Avoid single-letter variables — use descriptive names even in short scopes (e.g. `step` not `i`, `color` not `c`).

### 2. Keep Structure Flat

- Prefer early returns.
- Avoid deep nesting where we can, including nested loops and nested `if` statements.

    ```js
    // ✗ Don't
    for (const source of sources) {
        for (const device of source.devices) {
            if (device.active) {
                // ...
            }
        }
    }

    // ✓ Do
    for (const device of activeDevices(sources)) {
        // ...
    }
    ```

- Inside a loop, prefer a guard (`continue` / `@if … { … }` extracted to a function) over an `if` that wraps the whole body.
- Avoid complex inline expressions.
- Extract non-trivial logic into named functions.
- Separate distinct logical steps inside a function body with a blank line, the way a paragraph break separates ideas in prose.

    ```js
    // ✗ Don't
    if (!isPanel(node)) continue;
    const primary = resolveThemeColor(theme);
    node.querySelectorAll("a").forEach((link) => applyLinkStyle(link, primary));

    // ✓ Do
    if (!isPanel(node)) continue;

    const primary = resolveThemeColor(theme);

    node.querySelectorAll("a").forEach((link) => applyLinkStyle(link, primary));
    ```

### 3. Intentional Abstraction

- Extract logic when it represents a reusable concept (utilities, helpers, domain logic).
- Prefer placing generic or conceptual functionality in dedicated files.
- Abstraction is encouraged when it improves clarity or separation — not only when repetition exists.
- Avoid abstractions that add indirection without improving structure.
- A mixin or function must add behavior, not rename CSS. No wrappers that only forward one property.

### 4. No Magic Values

- Avoid magic numbers and strings.
- Use constants or configuration objects.
- Group related configuration together. In SCSS, defaults live in `src/scss/config/_public.scss`.

### 5. Separation of Concerns

- Separate data logic from presentation.
- Keep functions focused on one responsibility.
- Avoid mixing unrelated concerns in a single file.

### 6. Predictability Over Cleverness

- Favor predictable patterns.
- Avoid smart shortcuts that reduce clarity.
- Prefer explicit code over implicit behavior.

### 7. Comments

- Comments explain **why**, not what — well-named code already says what it does.
- Keep comments as short and declarative as possible. If a comment genuinely needs more than one line, format it as a proper multiline comment rather than stretching a single line.
- A file's own top-of-file intro comment is a `/** */` block in JS and a `///` block in SCSS, never stacked `//` lines. Keep it tight.
- Don't add a comment when the code is already self-explanatory.
- When a comment makes more than one point, format it as a bulleted list — one point per bullet, each a short declarative sentence ending with a period — instead of a dense flowing paragraph.
- Avoid commenting a single declaration — prefer a self-explanatory name. Only add one when truly needed, with a blank line before and after.
- Public functions and mixins get full docs: JSDoc `/** */` in JS, SassDoc `///` in SCSS.
    - A short description (its first paragraph is the line in `docs/INDEX.md`), `@param` for every parameter with its type, default and shape, `@return` (functions) or
      `@output` (mixins), `@throws` when it can fail, and an `@example`.
    - SCSS internals and `utils/` get the same docs, `@example` included, showing what the input and the output
      look like (e.g. the map a function returns). Name them after what they return or do, not a metaphor.
    - SCSS docs are `///`, never `/* */` or `/** */`: Sass emits those into the consumer's CSS, and editor tools
      (Some Sass) read only `///` as documentation.
    - End a doc block that has an `@example` with a bare `///` line. VS Code's SassDoc grammar ends an example
      only at the next `@` or a bare `///`; without it the declaration below is colored as a comment.
    - Never start a doc line with `//`: show results with `->` (e.g. `gap: kit.space(4); -> var(--space-4, 1rem)`).
    - `tests/sassdoc.test.js` checks that every public Sass member has these tags.

---

## Library Boundaries

- Never touch `window`, `document`, `localStorage` or other browser-only APIs at module load time. Browser work happens inside functions.
- Sass imports emit no CSS. Public SCSS contains definitions only: no global selectors, resets, fonts or generated classes.
- Consumer selectors, palette, theme and component variants belong to the consumer.
- Plain ESM with explicit `.js` extensions and relative internal imports. No consumer aliases.

---

## Structural Separation Comments

Use separation comments to visually structure files with multiple logical groups:

```js
// ======== Section Name ======== //
```

- JS files that have both private and public members use exactly two major sections, in this order:
  `// ======== Private ======== //` (private constants, variables, helpers) and `// ======== Public ======== //`.
  SCSS separates them by file instead (see SCSS).
  Imports and module-level constants stay above them. Never interleave private and public members.
- Private means: SCSS members starting with `-`, JS functions that are not exported.
- Micro comments (sub-groups within a section, e.g. `// *** Buttons` under Public) use `// *** Label`.
- Sections must represent meaningful conceptual groups — not individual functions or single lines.
- Do NOT add separation comments in small or simple files.
- No empty line between a separation comment and the code it introduces.

---

## SCSS

- Modern Sass modules only: namespaced `@use`, `@forward`, `sass:*` modules. No global built-ins (`map-get`, `str-index`…).
- One folder per topic: `_index.scss` only forwards `_public.scss`; `_internal.scss` holds that topic's helpers.
- `_public.scss` is the API: it contains public members only and reads helpers as `internal.name(…)`.
- Generic helpers used by several topics live in `utils/` (one file per concern), neither forwarded nor exported.
- Internal helpers have no `-`/`_` prefix: Sass would make them private to their file. The `internal.`/`utils.`
  namespace marks them at every call site. Use `-` only for a member used inside its own file.
- An internal file must not call its own topic's public members (that would be a module cycle); move shared
  logic into the internal file or into `utils/`.
- An internal file may read another topic's internal file when it needs that topic's data, e.g.
  `components/_internal.scss` checks button colors against `theme/_internal.scss`. `utils/` never does, because
  every topic loads it.
- Use keyword arguments for longer mixin calls, and always for colors (`kit.card($background: card)`); a
  mixin's main subject stays positional (`kit.btn(primary)`, `kit.gradient((…), 135deg)`).
- Use ordinary CSS after a mixin for one-off styles. Avoid building a configuration language out of maps.
- Validate public input with `@error` messages that name the bad value and the valid options.

---

## Formatting and Checks

- Four spaces, double quotes, semicolons, LF, 120 columns; Prettier owns formatting.
- ESLint owns correctness.
- Use multiline formatting for maps/objects with more than one key when the line exceeds ~80 characters.
- Test API boundaries, failures and regressions. No tests that merely mirror implementation.
- Run `pnpm check` before finishing.
