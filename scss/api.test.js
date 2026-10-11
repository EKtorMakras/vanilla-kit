import { test, expect } from "vitest";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { compileString } = createRequire(import.meta.url)("sass");
const loadPaths = [fileURLToPath(new URL("./", import.meta.url))];
const css = (source) => compileString(source, { loadPaths }).css;
const kit = (body, config = "") => css(`@use "index" as kit${config}; ${body}`);

const TOPICS = readdirSync(new URL("./", import.meta.url), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !["palettes", "utils"].includes(entry.name))
    .map((entry) => entry.name);

test("Every topic, palette and internal module imports without emitting CSS", () => {
    for (const name of [...TOPICS, "utils", "palettes/tailwind", "index"]) {
        expect(css(`@use "${name}";`), name).toBe("");
    }
});

test("Only public members reach consumers: utils and topic internals are not forwarded", () => {
    expect(TOPICS).toHaveLength(14);
    expect(() => kit(".x { a: kit.paint(red); }")).toThrow(/Undefined function/);
    expect(() => kit(".x { a: kit.require-key((a: 1), a, x); }")).toThrow(/Undefined function/);
    expect(() => kit(".x { a: kit.breakpoint(md); }")).toThrow(/Undefined function/);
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

    const token = kit(".x { @include kit.btn(primary-500); }");
    expect(token).toContain("background-color: var(--clr-primary-500)");
    expect(token).toContain("color: var(--clr-primary-500-fg)");
    expect(token).toContain("color-mix(in srgb, var(--clr-primary-500), black 12%)");

    const raw = kit(".x { @include kit.btn(var(--accent), $text: white); }");
    expect(raw).toMatch(/background-color: var\(--accent\);\s*color: white/);
    const outlined = kit(".x { @include kit.btn(primary-600, outlined); }");
    expect(outlined).toMatch(
        /background-color: transparent;\s*border-color: var\(--clr-primary-600\);\s*color: var\(--clr-primary-600\)/
    );
    expect(outlined).toMatch(
        /:hover[^{]*\{\s*background-color: var\(--clr-primary-600\);\s*color: var\(--clr-primary-600-fg\)/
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

test("Column grid: 12 columns by default, spans with start and full row, explicit errors", () => {
    const result = kit(
        ".page { @include kit.columns; } .side { @include kit.span(4); } .offset { @include kit.span(4, $start: 3); } .wide { @include kit.span(full); }"
    );

    expect(result).toContain("grid-template-columns: repeat(12, minmax(0, 1fr))");
    expect(result).toContain("grid-column: span 4");
    expect(result).toContain("grid-column: 3 / span 4");
    expect(result).toContain("grid-column: 1 / -1");
    expect(kit(".x { @include kit.columns; }", " with ($columns: 6)")).toContain("repeat(6, minmax(0, 1fr))");

    expect(() => kit(".x { @include kit.span(0); }")).toThrow(/whole column count from 1/);
    expect(() => kit(".x { @include kit.span(2.5); }")).toThrow(/whole column count from 1/);
    expect(() => kit(".x { @include kit.span(2, $start: 0); }")).toThrow(/whole column number from 1/);
    expect(() => kit(".x { @include kit.columns(0); }")).toThrow(/columns\(\) needs a whole column count/);
});

test("Reset is opt-in, layered by default and can be emitted without a layer", () => {
    expect(kit("")).toBe("");

    const layered = kit("@include kit.reset;");

    expect(layered).toMatch(/^@layer reset \{/);
    expect(layered).toContain("box-sizing: border-box");
    expect(layered).toContain("ul[role=list]");
    expect(layered).toContain("prefers-reduced-motion: reduce");

    const plain = kit("@include kit.reset($layer: null);");

    expect(plain).not.toContain("@layer");
    expect(plain).toContain("box-sizing: border-box");
});

const themeConfig = ` with (
    $colors: (primary: #7357e8, neutral: #6b6878),
    $themes: (
        light: (bg: #f5f4f0, text: neutral-900, accent: primary-500),
        dark: (primary: #a594f9, bg: #17161c, accent: primary-400),
    )
)`;

test("theme() emits palettes and the default theme on :root, other themes on [data-theme]", () => {
    const result = kit("@include kit.theme;", themeConfig);
    const [root, dark] = result.split(":root[data-theme=dark]");

    expect(root).toContain("--space-1:");
    expect(root).toContain("--clr-primary: #7357e8");
    expect(root).toContain("--clr-primary-500-fg:");
    expect(root).toContain("--clr-text: var(--clr-neutral-900)");
    expect(root).toContain("color-scheme: light");

    expect(dark).toContain("--clr-primary: #a594f9");
    expect(dark).toContain("--clr-primary-50:");
    expect(dark).toContain("--clr-accent: var(--clr-primary-400)");
    expect(dark).toContain("color-scheme: dark");
    expect(dark).not.toContain("--space-1:");
});

test("color() reads palette, theme and status names and rejects unknown ones", () => {
    const result = kit(".x { a: kit.color(primary-500); b: kit.color(accent); c: kit.color(error); }", themeConfig);

    expect(result).toMatch(/a: var\(--clr-primary-500\);\s*b: var\(--clr-accent\);\s*c: var\(--clr-error\)/);
    expect(() => kit(".x { a: kit.color(primry-500); }", themeConfig)).toThrow(/Unknown color `primry-500`/);
    expect(() =>
        kit("@include kit.theme;", " with ($colors: (primary: red), $themes: (light: (primary: primary-300)))")
    ).toThrow(/palette color `primary` must be a color/);
});

test("Status colors are palettes: scale and fg colors, replaced in $colors and re-tinted per theme", () => {
    const config = ` with ($colors: (primary: #7357e8, error: #b00020), $themes: (light: (alert: success-100), dark: (success: #66bb6a)))`;
    const result = kit("@include kit.theme; .x { @include kit.btn(warning); }", config);
    const [root, dark] = result.split(":root[data-theme=dark]");

    expect(root).toContain("--clr-success: #2e7d32");
    expect(root).toContain("--clr-success-100:");
    expect(root).toContain("--clr-warning-fg:");
    expect(root).toContain("--clr-error: #b00020");
    expect(root).not.toContain("#d32752");
    expect(root).toContain("--clr-alert: var(--clr-success-100)");
    expect(dark).toContain("--clr-success: #66bb6a");
    expect(dark).toContain("--clr-success-50:");
    expect(result).toContain("color: var(--clr-warning-fg)");
});

test("Prefixes come from config and reach tokens, theme, color() and buttons", () => {
    const config = ` with ($prefixes: (color: c, space: s, radius: r, shadow: sh, font-size: f, font-weight: w, duration: d, ease: e, z-index: zi), $colors: (primary: #7357e8))`;
    const result = kit(
        "@include kit.theme; .x { gap: kit.space(2); color: kit.color(primary); @include kit.btn(primary-500); }",
        config
    );

    expect(result).toContain("--s-2:");
    expect(result).toContain("--c-primary-500:");
    expect(result).toContain("gap: var(--s-2, 0.5rem)");
    expect(result).toContain("color: var(--c-primary)");
    expect(result).toContain("background-color: var(--c-primary-500)");
    expect(result).not.toContain("--clr-");
});

test("Ready-made scales: all of Tailwind next to a generated primary, with exact values and fg colors", () => {
    const result = css(`
        @use "sass:map";
        @use "palettes/tailwind";
        @use "index" as kit with (
            $colors: map.merge(tailwind.$colors, (primary: #7357e8)),
            $themes: (light: (surface: slate-50, text: slate-900, edge: transparent, ink: currentColor))
        );
        @include kit.theme;
        .x { color: kit.color(sky-500); }
    `);

    expect(result).toContain("--clr-slate-50: #f8fafc");
    expect(result).toContain("--clr-pink-200: #fbcfe8");
    expect(result).toContain("--clr-sky: #0ea5e9");
    expect(result).toContain("--clr-fuchsia-950-fg:");
    expect(result).toContain("--clr-primary-500: #7357e8");
    expect(result).toContain("--clr-surface: var(--clr-slate-50)");
    expect(result).toContain("--clr-edge: transparent");
    expect(result).toContain("--clr-ink: currentColor");
    expect(result).toContain("color: var(--clr-sky-500)");
    expect(result.match(/--clr-[a-z]+-950-fg:/g)).toHaveLength(27); // 22 Tailwind hues, primary and 4 status colors
});

test("Theme tokens that do not exist and empty palette colors fail with a clear message", () => {
    expect(() =>
        kit("@include kit.theme;", " with ($colors: (primary: red), $themes: (light: (surface: slate-50)))")
    ).toThrow(/Unknown palette token `slate-50`/);
    expect(() =>
        kit("@include kit.theme;", " with ($colors: (primary: red), $themes: (light: (text: primary-500-fg)))")
    ).not.toThrow();
    expect(() => kit("@include kit.theme;", " with ($colors: (primary: null))")).toThrow(
        /Palette color `primary` must be a color or a map of steps/
    );
});

test("color-scheme is a theme key for any theme name and never becomes a color variable", () => {
    const result = kit(
        "@include kit.theme;",
        ` with (
            $colors: (neutral: #6b6878),
            $themes: (
                light: (surface: neutral-50),
                dark: (surface: neutral-900, color-scheme: light),
                sepia: (surface: #f4ecd8, color-scheme: light),
                dim: (surface: #1e1e24, color-scheme: dark),
                plain: (surface: #fff),
            )
        )`
    );
    const block = (name) => result.split(`:root[data-theme=${name}]`)[1].split("}")[0];

    expect(result.split(":root[data-theme")[0]).toContain("color-scheme: light");
    expect(block("dark")).toContain("color-scheme: light");
    expect(block("sepia")).toContain("color-scheme: light");
    expect(block("dim")).toContain("color-scheme: dark");
    expect(block("plain")).not.toContain("color-scheme");
    expect(result).not.toContain("--clr-color-scheme");
    expect(() => kit(".x { a: kit.color(color-scheme); }", " with ($themes: (sepia: (color-scheme: light)))")).toThrow(
        /Unknown color `color-scheme`/
    );
});

test("$colors takes a list of palettes merged in order, and rejects a name defined twice", () => {
    const material =
        "(red: (50: #ffebee, 500: #f44336, 900: #b71c1c), teal: (50: #e0f2f1, 500: #009688, 900: #004d40))";
    const result = css(`
        @use "sass:map";
        @use "palettes/tailwind";
        @use "index" as kit with (
            $colors: ((slate: map.get(tailwind.$colors, slate)), ${material}, (primary: #7357e8)),
            $themes: (light: (surface: slate-50, accent: teal-500))
        );
        @include kit.theme;
    `);

    expect(result).toContain("--clr-slate-50: #f8fafc");
    expect(result).toContain("--clr-red-500: #f44336");
    expect(result).toContain("--clr-teal: #009688");
    expect(result).toContain("--clr-primary-500: #7357e8");
    expect(result).toContain("--clr-accent: var(--clr-teal-500)");

    expect(() =>
        css(`
            @use "palettes/tailwind";
            @use "index" as kit with ($colors: (tailwind.$colors, ${material}));
            @include kit.theme;
        `)
    ).toThrow(/Color `red` is defined twice in \$colors/);

    expect(() =>
        css(`
            @use "sass:map";
            @use "palettes/tailwind";
            @use "index" as kit with ($colors: (tailwind.$colors, (md-red: map.get(${material}, red))));
            @include kit.theme;
        `)
    ).not.toThrow();
});
