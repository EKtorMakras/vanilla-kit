# CI/CD

How Vanilla Kit keeps `main` releasable. Principle: **put each check at the earliest point where it is fast enough,
and again at a point that cannot be skipped.**

| Point                 | What runs                              | Why there                                    | Status  |
| --------------------- | -------------------------------------- | -------------------------------------------- | ------- |
| `git commit` (local)  | ESLint + Prettier on staged files      | Seconds, so nobody turns it off              | Done    |
| `git commit` (local)  | commitlint on the message              | Release automation reads these titles        | Done    |
| `git push` (local)    | `pnpm check`                           | Never push something broken                  | Done    |
| Pull request / `main` | `pnpm check` on a clean machine        | Cannot be skipped, catches "works on mine"   | Done    |
| Merge into `main`     | Required green check, no direct pushes | `main` is always releasable                  | Planned |
| Before a release      | Package test, changelog, review pass   | Other projects install the tag               | Planned |
| Weekly                | Dependency updates and audit           | The ecosystem moves even when this repo does | Planned |

## Architecture when complete

Nodes marked _planned_ do not exist yet. Everything else is in place.

```mermaid
%%{init: {'themeVariables': {'fontSize': '20px', 'lineColor': '#6e7f99'}, 'themeCSS': '.edgeLabel, .edgeLabel p {background-color: #37474F; color: #ffffff} .edgeLabel p {padding: 6px 0}', 'flowchart': {'nodeSpacing': 110, 'rankSpacing': 100, 'wrappingWidth': 400}}}%%
flowchart TD
  subgraph LOCAL ["  Local  <br/><br/>  "]
    direction LR
    PC[\"   pre-commit<br/><small>   lint-staged, docs   </small>   "/]
    CM[\"   commit-msg<br/><small>   commitlint   </small>   "/]
    PP[\"   pre-push<br/><small>   pnpm check   </small>   "/]
    PC -->|"&nbsp;&nbsp;&nbsp;pass&nbsp;&nbsp;&nbsp;"| CM
    CM -->|"&nbsp;&nbsp;&nbsp;pass&nbsp;&nbsp;&nbsp;"| PP
  end

  subgraph GH ["  GitHub: pull request  <br/><br/>  "]
    direction TB
    DEP[/"  Dependabot, weekly (planned)  "/]
    PR["   Pull request   "]
    CI[/"   CI: pnpm check<br/><small>   + package test, audit (planned)   </small>   "\]
    GATE{"  CI green?  "}
    BLOCK(("  merge<br/>blocked  "))
    MAIN["   main   <br/><small>   protected (planned)   </small>"]
    DEP -->|"&nbsp;&nbsp;&nbsp;update PRs&nbsp;&nbsp;&nbsp;"| PR
    PR -->|"&nbsp;&nbsp;&nbsp;triggers&nbsp;&nbsp;&nbsp;"| CI
    CI --> GATE
    GATE -->|"&nbsp;&nbsp;&nbsp;yes&nbsp;&nbsp;&nbsp;"| MAIN
    GATE -->|"&nbsp;&nbsp;&nbsp;no&nbsp;&nbsp;&nbsp;"| BLOCK
  end

  subgraph REL ["  Release (planned)  <br/><br/>  "]
    direction LR
    RP["   Release PR<br/><small>   release-please   </small>   "]
    REV[/"   Claude review<br/><small>   comments only   </small>   "\]
    TAG["   Tag + GitHub Release   "]
    USERS>"   Consumer projects<br/><small>   install from tag   </small>   "]
    RP -->|"&nbsp;&nbsp;&nbsp;review&nbsp;&nbsp;&nbsp;"| REV
    RP -->|"&nbsp;&nbsp;&nbsp;merge&nbsp;&nbsp;&nbsp;"| TAG
    TAG -->|"&nbsp;&nbsp;&nbsp;install&nbsp;&nbsp;&nbsp;"| USERS
  end

  LOCAL -->|"&nbsp;&nbsp;&nbsp;push branch, open PR&nbsp;&nbsp;&nbsp;"| GH
  GH -->|"&nbsp;&nbsp;&nbsp;release-please opens PR&nbsp;&nbsp;&nbsp;"| REL

  classDef actor      fill:#1565C0,stroke:#0D47A1,color:#ffffff,stroke-width:2px
  classDef external   fill:#6A1B9A,stroke:#4A148C,color:#ffffff,stroke-width:2px
  classDef event      fill:#37474F,stroke:#263238,color:#ffffff,stroke-width:2px
  classDef action     fill:#F9A825,stroke:#F57F17,color:#000000,stroke-width:2px
  classDef decision   fill:#C62828,stroke:#8E0000,color:#ffffff,stroke-width:2px
  classDef error      fill:#B71C1C,stroke:#7F0000,color:#ffffff,stroke-width:2px
  classDef middleware fill:#002171,stroke:#001545,color:#ffffff,stroke-width:2px

  class PR,MAIN,RP,TAG actor
  class USERS external
  class DEP event
  class CI,REV action
  class GATE decision
  class BLOCK error
  class PC,CM,PP middleware

  style LOCAL fill:#1b2230,stroke:#3a4660,color:#c3cee0
  style GH fill:#1b2230,stroke:#3a4660,color:#c3cee0
  style REL fill:#1b2230,stroke:#3a4660,color:#c3cee0
```

## Done

### Husky: `.husky/`

Runs scripts on git events. `"prepare": "husky"` in `package.json` points git at `.husky/_` during `pnpm install`,
so every clone gets the hooks without extra setup. The hooks are three one-line files:

- `pre-commit` runs `pnpm exec lint-staged`, then `pnpm docs:build`, and adds the generated docs to the commit. It reads
  the files on disk, so with a partly staged file the docs also include its unstaged comments.
- `commit-msg` runs `pnpm exec commitlint --edit`.
- `pre-push` runs `pnpm check`.

All can be skipped with `--no-verify`, which is why CI exists.

### lint-staged: `lint-staged.config.js`

Runs commands on **staged files only**, so a commit stays fast.

- `*.{js,mjs,json,jsonc,json5}`: `eslint --fix --max-warnings 0`.
- Every file type Prettier knows: `prettier --write --ignore-unknown`.

Fixes are added back to the same commit. If a command fails, the commit is aborted and the files are restored.

### commitlint: `commitlint.config.js`

Checks the commit message. It needs its own hook, because lint-staged only receives file names.

- Conventional Commits prefixes (`@commitlint/config-conventional`), plus `temp`, scope optional, no issue line required.
- Title up to 100 characters. The description has no limits.

### `pnpm check`

One command for "is this repo healthy": `lint`, then `format:check`, `test`, `build`, stopping at the first failure.
The pre-push hook and CI both run it, so there is one definition of "passing".

### GitHub Actions: `.github/workflows/ci.yml`

Runs `pnpm check` on a clean Ubuntu machine for pushes to `main`, for pull requests and by hand
(`workflow_dispatch`).

- Node version comes from `.nvmrc`, pnpm version from `packageManager`, so CI cannot drift from local.
- `pnpm install --frozen-lockfile` fails if the lockfile does not match `package.json`.
- A newer push to the same branch cancels the older run.
- Read-only token (`contents: read`) and a 10 minute timeout.

## Next steps

In this order. Each step builds on the one before it.

| Step               | What                                                                                                               | Why                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Branch protection  | Ruleset on `main` in GitHub settings: PR required, the `check` job required. Work on `feat/…` branches             | Makes CI a gate instead of a notification                                                                                 |
| Release automation | release-please reads Conventional Commits, opens a Release PR with the version and `CHANGELOG.md`                  | Version and changelog come from commits, so none is forgotten. Tags are how users install, since the package is `private` |
| Package test       | `pnpm pack`, install in a temp project, `@use` every SCSS entry in `exports`, `import` the JS entry, run `publint` | Tests what users install, not the source. Catches a file missing from `files` or a dead `exports` path                    |
| Dependency updates | Dependabot, weekly and grouped, for npm and for the Actions. `pnpm audit` as a warning                             | `sass` and `vite` change often                                                                                            |
| Review pass        | First a local skill run before a release, later `claude-code-action` on the Release PR                             | Catches API changes without a semver bump, stale guides, Sass that emits CSS on import. Comments only, never blocks       |

Smaller leftovers: a Node matrix (24 plus latest) and a README badge for CI.

Open decisions: release-please or changesets; whether the package stays `private` (changes the package test and the
release steps).
