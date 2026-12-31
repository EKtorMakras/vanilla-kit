# Development

Working on the library itself. How the checks fit together is in [CI-CD.md](CI-CD.md).

## Commands and Git hooks

`pnpm check` runs lint, formatting, tests and a production build.
`pnpm build` builds the playground into `dist/`; `pnpm preview` serves it.
`pnpm install` also installs Git hooks (Husky): a commit fixes and lints the staged files (lint-staged), rebuilds the
generated docs and checks its message (commitlint), and a push runs `pnpm check`. `git commit --no-verify` and `git push --no-verify` skip them.

Commit titles look like `feat: add a toast component`: a prefix (`build`, `chore`, `ci`, `docs`, `feat`, `fix`,
`perf`, `refactor`, `revert`, `style`, `temp`, `test`), an optional `(scope)`, `!` for a breaking change, and at most 100
characters. Put anything longer in the description.

The library lives in `src/` (`src/scss/`, `src/js/`). In the playground and tests, `@` is `src/` and `~` is the
repository root (`vite.config.js`); package consumers keep using `@emakras/vanilla-kit/scss`.

## Which file do I change?

| I want to…                             | File                                                   |
| -------------------------------------- | ------------------------------------------------------ |
| Change defaults (breakpoints, tokens…) | `src/scss/config/_public.scss`                         |
| Find an SCSS tool                      | `src/scss/<topic>/_public.scss` (see `docs/INDEX.md`)  |
| Configure the example as a consumer    | `playground/_theme.scss`                               |
| Write my own buttons/cards             | `playground/style.scss`                                |
| Add a JavaScript utility               | `src/js/utils/<group>/`, export from `src/js/index.js` |
| Read the AI / code style instructions  | `CLAUDE.md`, `.claude/context/`                        |
| Update the generated docs              | `pnpm docs:build` writes `docs/INDEX.md`, `docs/api/`  |

## Testing as a real package

```sh
pnpm check
pnpm pack --pack-destination /tmp
# From another project:
pnpm add /tmp/emakras-vanilla-kit-0.7.1.tgz
```

The archive contains only SCSS, JS and package documentation. Vite, the tests and the playground are
development tools; no library build or registry is needed for a local install.
