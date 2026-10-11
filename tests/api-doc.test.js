import { test, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import * as library from "../src/js/index.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const api = read("../docs/API.md");
const { version } = JSON.parse(read("../package.json"));

const PUBLIC_SCSS = readdirSync(new URL("../scss/", import.meta.url), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !["palettes", "utils"].includes(entry.name))
    .flatMap((entry) => [...read(`../scss/${entry.name}/_public.scss`).matchAll(/^@(?:mixin|function) ([a-z-]+)/gm)])
    .map((match) => match[1]);

test("API.md names the package version on its first line", () => {
    expect(api.split("\n")[0]).toBe(`# @emakras/vanilla-kit API — v${version}`);
    expect(api).toContain(`vanilla-kit.git#v${version}`);
});

test("API.md documents every public Sass member and JS export", () => {
    const members = [...PUBLIC_SCSS, ...Object.keys(library)];
    const missing = members.filter((name) => !api.includes(`\`${name}\``));

    expect(missing).toEqual([]);
});
