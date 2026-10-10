import { test, expect } from "vitest";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { compileString } = createRequire(import.meta.url)("sass");
const loadPaths = [fileURLToPath(new URL("./", import.meta.url))];
const css = (source) => compileString(source, { loadPaths }).css;
const kit = (body, config = "") => css(`@use "index" as kit${config}; ${body}`);

test("Every module, including palettes, imports without emitting CSS", () => {
    const modules = readdirSync(new URL("./", import.meta.url))
        .filter((name) => name.endsWith(".scss"))
        .map((name) => name.slice(1, -5))
        .concat("palettes/tailwind");
    for (const name of modules) {
        expect(css(`@use "${name}";`), name).toBe("");
    }
});

test("Configuration on the first import reaches tokens and layout", () => {
    const result = kit(
        ":root { @include kit.properties; } .x { gap: kit.space(3); @include kit.container; }",
        " with ($space-unit: 0.5rem, $space-steps: 4, $container: 60rem)"
    );
    expect(result).toContain("--space-4: 2rem");
    expect(result).not.toContain("--space-5");
    expect(result).toContain("gap: var(--space-3, 1.5rem)");
    expect(result).toContain("60rem");
});

test("Token accessors return variables with fallbacks and reject unknown keys", () => {
    expect(kit(".x { r: kit.radius(lg); z: kit.z(modal); s: kit.space(0); }")).toMatch(
        /r: var\(--radius-lg, 1rem\);\s*z: var\(--z-modal, 1000\);\s*s: 0/
    );
    expect(() => kit(".x { r: kit.radius(huge); }")).toThrow(/Unknown radius `huge`/);
    expect(() => kit(".x { g: kit.space(1.5); }")).toThrow(/whole unitless step/);
    expect(() => kit(".x { g: kit.space(99); }")).toThrow(/from 0 to 16/);
});

test("Media queries are mobile-first and accept keys or lengths", () => {
    const result = kit(
        ".x { @include kit.respond(md) { a: b; } @include kit.respond-below(30rem) { a: b; } @include kit.respond-between(sm, lg) { a: b; } }"
    );
    expect(result).toContain("(width >= 48rem)");
    expect(result).toContain("(width < 30rem)");
    expect(result).toContain("(36rem <= width < 64rem)");
    expect(() => kit("@include kit.respond(huge) {}")).toThrow(/Unknown breakpoint/);
});

test("Buttons derive colors from Sass colors and token names; raw CSS values stay explicit", () => {
    const sass = kit(".x { @include kit.btn(#7357e8); }");
    expect(sass).toMatch(/background-color: #7357e8;\s*color: #fff/);
    expect(sass).toContain(":hover:not(:disabled, [aria-disabled=true])");
    expect(sass).toContain(":focus-visible");

    const token = kit(".x { @include kit.btn(brand-500); }");
    expect(token).toContain("background-color: var(--clr-brand-500)");
    expect(token).toContain("color: var(--clr-brand-500-fg)");
    expect(token).toContain("color-mix(in srgb, var(--clr-brand-500), black 12%)");

    const raw = kit(".x { @include kit.btn(var(--accent), $text: white); }");
    expect(raw).toMatch(/background-color: var\(--accent\);\s*color: white/);
    const outlined = kit(".x { @include kit.btn(brand-600, outlined); }");
    expect(outlined).toMatch(
        /background-color: transparent;\s*border-color: var\(--clr-brand-600\);\s*color: var\(--clr-brand-600\)/
    );
    expect(outlined).toMatch(
        /:hover[^{]*\{\s*background-color: var\(--clr-brand-600\);\s*color: var\(--clr-brand-600-fg\)/
    );

    const base = kit(".x { @include kit.btn; }");
    expect(base).not.toMatch(/background-color:/);

    expect(() => kit(".x { @include kit.btn($size: huge); }")).toThrow(/Unknown button size/);
    expect(() => kit(".x { @include kit.btn(red, ghost); }")).toThrow(/variant must be one of filled, outlined/);
});

test("Social icons use official colors and the Instagram gradient on icon fonts", () => {
    const result = kit(".x { @include kit.social-icon(instagram, lg, $official: true); }");
    expect(result).toContain("color: #e4405f");
    expect(result).toContain(".x i {");
    expect(result).toContain("background-clip: text");
    expect(kit(".x { @include kit.social-icon(linkedin, $official-on-hover: true); }")).toMatch(
        /\.x:hover \{\s*color: #0a66c2/
    );
    expect(() => kit(".x { @include kit.social-icon(myspace); }")).toThrow(/Unknown social network/);
});

test("Helpers keep their documented output", () => {
    const result = kit(
        '.x { a: kit.rem(24px); b: kit.em(24, 12); c: kit.strip-unit(3rem); d: kit.svg-url("<svg></svg>"); @include kit.grid(15rem, 1rem, 3); @include kit.triangle(10px, up, red); }'
    );
    expect(result).toContain("a: 1.5rem");
    expect(result).toContain("b: 2em");
    expect(result).toContain("c: 3");
    expect(result).toContain("xmlns=%22http://www.w3.org/2000/svg%22");
    expect(result).toContain("(100% - 1rem * 2) / 3");
    expect(result).toContain("border-bottom-color: red");
    expect(() => kit(".x { @include kit.center(table); }")).toThrow(/center\(\) method/);
});
