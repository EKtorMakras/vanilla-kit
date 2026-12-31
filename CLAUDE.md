# Vanilla Kit

Read `.claude/context/CODE_STYLE.md` and `.claude/context/ARCHITECTURE.md` before changes.
Run `pnpm check`. This is a personal SCSS/vanilla JS package, not a Vue application.
Write all docs, comments and playground text in English.
Library: `src/scss/` and `src/js/`. Consumer example: `playground/`.
`docs/INDEX.md` and `docs/api/` are generated from the SassDoc and JSDoc comments: run `pnpm docs:build` after changing them.
Keep Sass imports CSS-free and JS imports safe without a DOM. Browser helpers may require a DOM when called.
Do not publish, add a remote, or migrate existing projects without a user request.
