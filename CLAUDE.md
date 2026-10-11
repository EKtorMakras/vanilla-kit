# Vanilla Kit

Read `.claude/context/CODE_STYLE.md` and `.claude/context/ARCHITECTURE.md` before changes.
Run `pnpm check`. This is a personal SCSS/vanilla JS package, not a Vue application.
Write all docs, comments and playground text in English.
Library: `src/scss/` and `src/js/`. Consumer example: `playground/`.
Keep `docs/API.md` in sync with every public export; `tests/api-doc.test.js` checks names and version.
Keep Sass imports free of CSS rules (doc comments only) and JS imports safe without a DOM. Browser helpers may require a DOM when called.
Do not publish, add a remote, or migrate existing projects without a user request.
