# Vanilla Kit

A small personal SCSS + vanilla JavaScript library. The mixins provide the tools;
the consumer project owns the classes and the design.

## Install

The package stays private. It is distributed from GitHub through version tags, without npm publish.

```sh
pnpm add "git+ssh://git@github.com/EKtorMakras/vanilla-kit.git#v0.7.1"
```

## SCSS

Configure the kit once, in a settings file, and import that file everywhere:

```scss
// styles/_settings.scss
@forward "@emakras/vanilla-kit/scss" with (
    $colors: (
        primary: #7357e8,
    ),
    $themes: (
        light: (
            bg: #f5f4f0,
            accent: primary-500,
            accent-fg: primary-500-fg,
        ),
    )
);
```

```scss
// styles/style.scss
@use "settings" as kit;

@include kit.theme; // tokens, palettes and themes as CSS variables

.cta {
    @include kit.btn(accent);
}
```

## JavaScript

```js
import { arrChunk, formatDate, truncateString } from "@emakras/vanilla-kit";
```

## AI assistants

In a consumer project, point its AI instructions at `node_modules/@emakras/vanilla-kit/docs/INDEX.md`. It matches
the installed version, so nothing has to be copied.

## Working on the library

Node 24 (`nvm use`) and pnpm 10.28.2:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the Vite URL for the playground. `pnpm check` runs lint, formatting, tests and a production build.

## Documentation

| Read                                   | For                                                   |
| -------------------------------------- | ----------------------------------------------------- |
| [SCSS guide](docs/SCSS.md)             | Configuration, themes, tokens, colors, buttons        |
| [Architecture](docs/ARCHITECTURE.md)   | Which folder depends on which, settings to CSS        |
| [JavaScript guide](docs/JAVASCRIPT.md) | How the utilities behave                              |
| [Index](docs/INDEX.md)                 | Every export, one line each (generated)               |
| [Development](docs/DEVELOPMENT.md)     | Commit rules, which file to change, testing a package |
| [CI/CD](docs/CI-CD.md)                 | Git hooks and the pipeline                            |
