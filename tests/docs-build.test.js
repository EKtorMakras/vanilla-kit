import { test, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import * as library from "@/js/index.js";
import { buildDocs } from "~/scripts/docs-build.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const index = read("../docs/INDEX.md");

/** Every public mixin, function and setting, read independently of the index builder. */
const SCSS_NAMES = readdirSync(new URL("../src/scss/", import.meta.url), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !["palettes", "utils"].includes(entry.name))
    .flatMap((entry) => [
        ...read(`../src/scss/${entry.name}/_public.scss`).matchAll(
            /^(?:@(?:mixin|function) ([a-z][a-z-]*)|(\$[a-z][a-z-]*):.*)/gm
        ),
    ])
    .map(([, member, setting]) => member ?? setting);

// A setting can be assigned again, e.g. to convert its px values to rem.
const PUBLIC_SCSS = [...new Set(SCSS_NAMES)];

test("Generated docs are up to date (run `pnpm docs:build`)", async () => {
    const files = await buildDocs();
    const pages = readdirSync(new URL("../docs/api/", import.meta.url), { recursive: true })
        .filter((file) => file.endsWith(".md"))
        .map((file) => `docs/api/${file}`);

    expect(pages.sort()).toEqual(
        Object.keys(files)
            .filter((path) => path.startsWith("docs/api/"))
            .sort()
    );

    for (const [path, content] of Object.entries(files)) {
        expect(read(`../${path}`), path).toBe(content);
    }
});

test("docs/INDEX.md lists every public Sass member, setting and JS export with a summary", () => {
    const listed = [...index.matchAll(/^- `([^`]+)`: \S/gm)].map(([, name]) => name);

    expect([...listed].sort()).toEqual([...PUBLIC_SCSS, ...Object.keys(library)].sort());
});

test("README.md installs the current package version", () => {
    const { version } = JSON.parse(read("../package.json"));

    expect(read("../README.md")).toContain(`vanilla-kit.git#v${version}`);
});
