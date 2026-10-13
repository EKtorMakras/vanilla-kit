import { test, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import * as library from "@/js/index.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const api = read("../docs/API.md");
const { version } = JSON.parse(read("../package.json"));

const PUBLIC_SCSS = readdirSync(new URL("../src/scss/", import.meta.url), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !["palettes", "utils"].includes(entry.name))
    .flatMap((entry) => [
        ...read(`../src/scss/${entry.name}/_public.scss`).matchAll(/^@(?:mixin|function) ([a-z][a-z-]*)/gm),
    ])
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

// ======== SassDoc ======== //
const TOPICS = readdirSync(new URL("../src/scss/", import.meta.url), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !["palettes", "utils"].includes(entry.name))
    .map((entry) => entry.name);

/** Every public mixin/function with its doc block and parameter names. */
function publicMembers() {
    return TOPICS.flatMap((topic) => {
        const source = read(`../src/scss/${topic}/_public.scss`);
        const pattern = /((?:^\/\/\/.*\n)+)@(mixin|function) ([a-z][a-z-]*)(?:\(([\s\S]*?)\))?\s*\{/gm;

        return [...source.matchAll(pattern)].map(([, doc, kind, name, params = ""]) => ({
            doc,
            kind,
            name: `${topic}/${name}`,
            params: [...params.matchAll(/(?:^|,)\s*\$([a-z-]+)/g)].map((match) => match[1]),
        }));
    });
}

test("Every public Sass member has docs: description, params, return or output, example", () => {
    const problems = [];

    for (const { doc, kind, name, params } of publicMembers()) {
        const tags = kind === "function" ? ["@return", "@example"] : ["@output", "@example"];
        const missingTags = tags.filter((tag) => !doc.includes(tag));
        const missingParams = params.filter((param) => !doc.includes(`} $${param}`));

        if (doc.startsWith("/// @")) problems.push(`${name}: no description`);
        if (missingTags.length > 0) problems.push(`${name}: ${missingTags.join(", ")}`);
        if (missingParams.length > 0) problems.push(`${name}: @param ${missingParams.join(", ")}`);
    }

    expect(publicMembers()).toHaveLength(PUBLIC_SCSS.length);
    expect(problems).toEqual([]);
});

test("Every SassDoc block with an @example ends with a bare ///, so VS Code does not color the next line as a comment", () => {
    const files = readdirSync(new URL("../src/scss/", import.meta.url), { recursive: true }).filter((file) =>
        file.endsWith(".scss")
    );
    const problems = [];

    for (const file of files) {
        const blocks = read(`../src/scss/${file}`).match(/(?:^\/\/\/.*\n)+/gm) ?? [];

        for (const block of blocks) {
            if (block.includes("/// @example") && !block.endsWith("///\n"))
                problems.push(`${file}: ${block.split("\n")[0]}`);
        }
    }

    expect(problems).toEqual([]);
});
