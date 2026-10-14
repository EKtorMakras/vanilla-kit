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
    expect(TOPICS).toHaveLength(16);
    expect(() => kit(".x { a: kit.button-colors(red, 0%); }")).toThrow(/Undefined function/);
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

test("Map settings merge into the defaults: partial and nested changes, null removes a key", () => {
    const config = ` with (
        $breakpoints: (sm: 640px, xxl: null),
        $button-sizes: (md: (padding: 1em 2em), xl: (padding: 0.9em 2em, font-size: xl)),
        $prefixes: (color: c)
    )`;
    const result = kit(
        `@include kit.theme;
        .a { @include kit.respond(sm) { b: c; } @include kit.respond(md) { b: c; } }
        .md { @include kit.btn-size(md); }
        .xl { @include kit.btn-size(xl); }
        .lg { @include kit.btn-size(lg); }
        .gap { gap: kit.space(2); }`,
        config
    );

    expect(result).toContain("width >= 40em");
    expect(result).toContain("width >= 48em");
    expect(result).toMatch(/\.md \{\s*padding: 1em 2em;\s*font-size: var\(--fs-md, 1\.6rem\)/);
    expect(result).toMatch(/\.xl \{\s*padding: 0\.9em 2em/);
    expect(result).toMatch(/\.lg \{\s*padding: 0\.75em 1\.6em/);
    expect(result).toContain("--c-success:");
    expect(result).toContain("gap: var(--space-2, 0.8rem)");
    expect(() => kit(".a { @include kit.respond(xxl) { b: c; } }", config)).toThrow(/Unknown breakpoint `xxl`/);
    expect(() => kit("", " with ($breakpoints: 40rem)")).toThrow(/take a map of changes/);
});

test("Token accessors return variables with fallbacks and reject unknown keys", () => {
    expect(kit(".x { r: kit.radius(lg); z: kit.z(modal); s: kit.space(0); }")).toMatch(
        /r: var\(--radius-lg, 1\.6rem\);\s*z: var\(--z-modal, 1000\);\s*s: 0/
    );
    expect(() => kit(".x { r: kit.radius(huge); }")).toThrow(/Unknown radius `huge`/);
    expect(() => kit(".x { g: kit.space(1.5); }")).toThrow(/whole unitless step/);
    expect(() => kit(".x { g: kit.space(99); }")).toThrow(/from 0 to 16/);
});

test("Root font size: px designs in rem of $root-font-size; the reset sets 62.5% for the default 10px", () => {
    const ten = kit(":root { @include kit.properties; } @include kit.reset($layer: null);");
    const sixteen = kit(
        ":root { @include kit.properties; } @include kit.reset($layer: null);",
        " with ($root-font-size: 16px)"
    );

    expect(ten).toContain("--space-1: 0.4rem");
    expect(ten).toContain("--fs-md: 1.6rem");
    expect(ten).toContain("--container: 115.2rem");
    expect(ten).toMatch(/html \{\s*font-size: 62\.5%;\s*\}\s*body \{\s*font-size: 1\.6rem;/);
    expect(sixteen).toContain("--space-1: 0.25rem");
    expect(sixteen).toContain("--fs-md: 1rem");
    expect(sixteen).not.toContain("62.5%");
    expect(kit(".x { a: kit.rem(24px); }", " with ($root-font-size: 16px)")).toContain("a: 1.5rem");

    const custom = kit(
        ":root { @include kit.properties; }",
        " with ($container: 1170px, $gutter: 20px, $radius-scale: (md: 6px))"
    );
    expect(custom).toContain("--container: 117rem");
    expect(custom).toContain("--gutter: 2rem");
    expect(custom).toContain("--radius-md: 0.6rem");
});

test("Font families are tokens: quoted names survive, a partial change keeps the other stacks", () => {
    const config = ' with ($font-families: (body: ("Baloo Tamma 2", system-ui, sans-serif)))';
    const result = kit(":root { @include kit.properties; } .x { a: kit.ff(); b: kit.ff(mono); }", config);

    expect(result).toContain('--ff-body: "Baloo Tamma 2", system-ui, sans-serif;');
    expect(result).toContain("--ff-heading: system-ui, sans-serif;");
    expect(result).toContain('a: var(--ff-body, "Baloo Tamma 2", system-ui, sans-serif);');
    expect(result).toMatch(/b: var\(--ff-mono, ui-monospace/);
    expect(() => kit(".x { a: kit.ff(serif); }")).toThrow(/Unknown font family `serif`/);
});

test("Media queries are mobile-first, in em of the browser's 16px, whatever the root font size", () => {
    const result = kit(
        ".x { @include kit.respond(md) { a: b; } @include kit.respond-below(48rem) { a: b; } @include kit.respond-between(sm, lg) { a: b; } @include kit.respond(30em) { a: b; } }"
    );
    expect(result).toContain("(width >= 48em)");
    expect(result).toContain("(width < 30em)");
    expect(result).toContain("(36em <= width < 64em)");
    expect(result).toContain("(width >= 30em)");
    expect(kit(".x { @include kit.respond(48rem) { a: b; } }", " with ($root-font-size: 16px)")).toContain(
        "(width >= 48em)"
    );
    expect(() => kit("@include kit.respond(huge) {}")).toThrow(/Unknown breakpoint/);
});

test("Buttons: a color name is themed and checked, any other CSS value is used as given", () => {
    const colors = " with ($colors: (primary: #7357e8), $themes: (light: (surface: neutral-50, accent: primary-500)))";

    const named = kit(".x { @include kit.btn(primary-500); }", colors);
    expect(named).toMatch(/background-color: var\(--clr-primary-500\);\s*color: var\(--clr-primary-500-fg\)/);
    expect(named).toContain("background-color: color-mix(in srgb, var(--clr-primary-500), black 12%)");
    expect(named).toContain(":hover:not(:disabled, [aria-disabled=true])");
    expect(named).toContain(":focus-visible");

    const outlined = kit(".x { @include kit.btn(primary-600, outlined); }", colors);
    expect(outlined).toMatch(
        /background-color: transparent;\s*border-color: var\(--clr-primary-600\);\s*color: var\(--clr-primary-600\)/
    );
    expect(outlined).toMatch(
        /:hover[^{]*\{\s*background-color: var\(--clr-primary-600\);\s*color: var\(--clr-primary-600-fg\)/
    );

    const raw = kit(".x { @include kit.btn(var(--brand), $text: white); } .y { @include kit.btn(#7357e8); }");
    expect(raw).toMatch(/background-color: var\(--brand\);\s*color: white/);
    expect(raw).toContain("background-color: color-mix(in srgb, var(--brand), black 12%)");
    expect(raw).toContain("background-color: color-mix(in srgb, #7357e8, black 12%)");

    expect(kit(".x { @include kit.btn; }")).not.toMatch(/background-color:/);
    expect(() => kit(".x { @include kit.btn(primry-500); }", colors)).toThrow(/Unknown color `primry-500`/);
    expect(() => kit(".x { @include kit.btn(surface); }", colors)).toThrow(/btn\(surface\) has no text color/);
    expect(kit(".x { @include kit.btn(surface, $text: black); }", colors)).toContain("color: black");
    const themeKeys = kit(".x { @include kit.btn(surface, outlined, $hover-text: accent); }", colors);
    expect(themeKeys).toMatch(/:hover[^{]*\{\s*background-color: var\(--clr-surface\);\s*color: var\(--clr-accent\)/);
    expect(kit(".x { @include kit.btn(var(--brand), $text: currentColor); }")).toContain("color: currentColor");
    expect(() => kit(".x { @include kit.btn(primary, $text: surfce); }", colors)).toThrow(/Unknown color `surfce`/);
    expect(() => kit(".x { @include kit.btn($size: huge); }")).toThrow(/Unknown button size/);
    expect(() => kit(".x { @include kit.btn(red, ghost); }")).toThrow(/variant must be one of filled, outlined/);
});

test("Dialog: themed box and backdrop, a motion-safe transition and a scroll lock for open modals", () => {
    const colors = " with ($colors: (primary: #7357e8), $themes: (light: (surface: neutral-50, text: neutral-900)))";
    const result = kit(
        ".modal { @include kit.dialog($background: surface, $color: text, $backdrop: primary-950); }",
        colors
    );
    const unlocked = kit(".modal { @include kit.dialog($lock-scroll: false); }");

    expect(result).toMatch(/\.modal \{[^}]*background: var\(--clr-surface\);\s*color: var\(--clr-text\)/);
    expect(result).toMatch(/\.modal::backdrop \{\s*background: var\(--clr-primary-950\)/);
    expect(result).toMatch(/@media \(prefers-reduced-motion: no-preference\)[^]*transition-behavior: allow-discrete/);
    expect(result).toMatch(/@starting-style \{\s*\.modal\[open\] \{\s*opacity: 0/);
    expect(result).toMatch(/:root:has\(\.modal:modal\) \{\s*overflow: hidden/);
    expect(unlocked).toContain("background: Canvas");
    expect(unlocked).not.toContain(":has(");
});

test("Animations: keyframes only on request, animate() uses tokens or each animation's defaults", () => {
    expect(kit("")).toBe("");

    const result = kit(`
        @include kit.keyframes(fade-in, shake);
        .a { @include kit.animate(slide-up); }
        .b { @include kit.animate(spin); }
        .c { @include kit.animate(pulse, $iterations: 3, $delay: 200ms); }
    `);

    expect(result).toMatch(/@keyframes kit-fade-in \{\s*from \{\s*opacity: 0;/);
    expect(result).toMatch(/@keyframes kit-shake \{\s*20%, 60% \{/);
    expect(result).not.toContain("@keyframes kit-spin");
    expect(result).toContain("animation: kit-slide-up var(--duration-base, 250ms) var(--ease-out,");
    expect(result).toContain("animation: kit-spin 1s linear infinite both;");
    expect(result).toContain("animation: kit-pulse 2s ease-in-out 200ms 3 both;");
    expect(kit("@include kit.keyframes;").match(/@keyframes /g)).toHaveLength(8);
    expect(kit("@include kit.keyframes(spin);", " with ($prefixes: (animation: app))")).toContain(
        "@keyframes app-spin"
    );
    expect(() => kit(".a { @include kit.animate(bounce); }")).toThrow(/Unknown animation `bounce`/);
});

test("Every mixin takes color names: palette tokens and theme keys become variables", () => {
    const colors = " with ($colors: (primary: #7357e8), $themes: (light: (card: #fff, line: primary-100)))";
    const result = kit(
        `.a { @include kit.surface(card, primary-900, $border: 1px solid kit.color(line)); }
        .b { @include kit.focus-ring(primary); }
        .c { @include kit.link-underline(primary-600); }
        .d { @include kit.gradient((primary-400, card 80%), 135deg); }
        .e { @include kit.stripes((primary-700, line)); }
        .f { @include kit.triangle(1rem, down, card); }
        .g { @include kit.scrollbar($thumb: primary-300, $track: line); }
        .h { @include kit.overlay(primary-900); }
        .i { @include kit.social-icon(github, $color: primary, $background: card); }`,
        colors
    );

    expect(result).toMatch(/background: var\(--clr-card\);\s*color: var\(--clr-primary-900\)/);
    expect(result).toContain("border: 1px solid var(--clr-line)");
    expect(result).toContain("outline: 2px solid var(--clr-primary)");
    expect(result).toContain("background-color: var(--clr-primary-600)");
    expect(result).toContain("linear-gradient(135deg, var(--clr-primary-400), var(--clr-card) 80%)");
    expect(result).toContain("var(--clr-primary-700) 0% 50%, var(--clr-line) 50% 100%");
    expect(result).toContain("border-top-color: var(--clr-card)");
    expect(result).toContain("scrollbar-color: var(--clr-primary-300) var(--clr-line)");
    expect(result).toContain("background: var(--clr-primary-900)");
    expect(result).toMatch(/background: var\(--clr-card\);\s*border-radius: 50%/);
    expect(kit(".a { @include kit.focus-ring(currentColor); @include kit.overlay(rgb(0 0 0 / 50%)); }")).toContain(
        "outline: 2px solid currentColor"
    );
    expect(() => kit(".a { @include kit.surface(crad); }", colors)).toThrow(/Unknown color `crad`/);
});

test("bg-image(): image files go through image-path(), url() and gradients stay, anything else fails", () => {
    expect(kit('.a { @include kit.bg-image("hero.JPG"); }')).toContain(
        'background-image: url("/assets/images/hero.JPG")'
    );
    expect(kit('.a { @include kit.bg-image(url("/x.png")); }')).toContain('background-image: url("/x.png")');
    expect(kit(".a { @include kit.bg-image(linear-gradient(red, blue)); }")).toContain("linear-gradient(red, blue)");
    expect(() => kit('.a { @include kit.bg-image("hero"); }')).toThrow(/needs an image file \(jpg, jpeg, png/);
});

test("Form controls: native inputs without the default look, colored by name, with focus and disabled states", () => {
    const colors = " with ($colors: (primary: #7357e8))";
    const result = kit(
        `.f { @include kit.field($focus-color: primary); }
        .s { @include kit.select; }
        .c { @include kit.checkbox($color: primary); }
        .r { @include kit.radio($color: primary, $size: 1.5em); }
        .w { @include kit.switch($color: success); }`,
        colors
    );

    expect(result).toMatch(/\.f:focus-visible \{\s*outline: none;\s*border-color: var\(--clr-primary\)/);
    expect(result).toMatch(/\.f\[aria-invalid=true\], \.f:user-invalid \{\s*border-color: var\(--clr-error\)/);
    expect(result).toMatch(/\.s \{[^}]*appearance: none;[^}]*background-image: linear-gradient\(45deg/);
    expect(result).toMatch(/\.c:checked, \.c:indeterminate \{\s*border-color: var\(--clr-primary\);/);
    expect(result).toMatch(/\.c:checked::before \{\s*transform: scale\(1\)/);
    expect(result).toMatch(/\.r \{[^}]*inline-size: 1\.5em;[^}]*border-radius: 50%/);
    expect(result).toMatch(/\.w \{[^}]*inline-size: 2\.5em;[^}]*block-size: 1\.25em/);
    expect(result).toMatch(/\.w:checked \{\s*background-color: var\(--clr-success\)/);
    expect(result).toMatch(/\.w:checked::before \{\s*transform: translateX\(1\.25em\)/);
    expect(result).toContain(".c:disabled");
    expect(result).toContain(".c:focus-visible");
    expect(() => kit(".c { @include kit.checkbox($color: primry); }", colors)).toThrow(/Unknown color `primry`/);

    const nested = kit(".form input[type=checkbox] { @include kit.checkbox; } select { @include kit.select; }");
    expect(nested).toMatch(/\.form label:has\(> input\[type=checkbox\]:disabled\) \{\s*opacity: 0\.5;/);
    expect(nested).toMatch(/\.form label > input\[type=checkbox\]:disabled \{\s*opacity: 1;/);
    expect(nested).toMatch(/select option,\s*select optgroup \{\s*background-color: Canvas;\s*color: CanvasText;/);
    expect(kit(".a { @include kit.surface($background: Canvas, $color: CanvasText); }")).toContain(
        "background: Canvas"
    );
});

test("$fg-colors: -fg tokens use your text pair where it reaches 4.5:1, pure black or white where it does not", () => {
    const config = " with ($colors: (primary: #7357e8), $fg-colors: (dark: #1e1b2e, light: #fafaf9))";
    const result = kit("@include kit.theme; .x { c: kit.fg-color(#7357e8); }", config);

    expect(result).toContain("--clr-primary-50-fg: #1e1b2e");
    expect(result).toContain("--clr-primary-500-fg: #fafaf9");
    expect(result).toContain("--clr-info-500-fg: #fff");
    expect(result).toContain("c: #fafaf9");
    expect(kit("@include kit.theme;", " with ($colors: (primary: #7357e8))")).toContain("--clr-primary-500-fg: #fff");
    expect(() => kit(".x { c: kit.fg-color(#777, #666, #888); }")).toThrow(
        /Neither #666 nor #888 reaches 4.5:1 on #777/
    );
});

test("Hover shift: negative darkens, positive lightens, globally or for one button", () => {
    const colors = ", $colors: (primary: #7357e8)";
    const darker = kit(".a { @include kit.btn(primary-500); }", ` with ($hover-shift: -12%${colors})`);
    const lighter = kit(".a { @include kit.btn(primary-500); }", ` with ($hover-shift: 15%${colors})`);
    const local = kit(".a { @include kit.btn(var(--brand), $hover-shift: 20%); }");

    expect(darker).toContain("background-color: color-mix(in srgb, var(--clr-primary-500), black 12%)");
    expect(lighter).toContain("background-color: color-mix(in srgb, var(--clr-primary-500), white 15%)");
    expect(local).toContain("background-color: color-mix(in srgb, var(--brand), white 20%)");
    expect(() => kit(".a { @include kit.btn(red, $hover-shift: 150%); }")).toThrow(/within -100% and 100%/);
});

test("Social icons use official colors and the Instagram gradient on icon fonts", () => {
    const result = kit(".x { @include kit.social-icon(instagram, lg, $official: true); }");
    expect(result).toContain("color: #e4405f");
    expect(result).toContain(".x i {");
    expect(result).toContain("background-clip: text");
    expect(kit(".x { @include kit.social-icon(linkedin, $official-on-hover: true); }")).toMatch(
        /\.x:hover \{\s*color: #0a66c2/
    );
    expect(kit(".x { c: kit.social-color(bluesky); }")).toContain("c: #1185fe");
    expect(kit(".x { c: kit.social-color(myspace); }", " with ($social-colors: (myspace: #003399))")).toContain(
        "#003399"
    );
    expect(() => kit(".x { @include kit.social-icon(myspace); }")).toThrow(/Unknown social network/);
});

test("Helpers keep their documented output", () => {
    const result = kit(
        '.x { a: kit.rem(24px); b: kit.em(24, 12); c: kit.strip-unit(3rem); d: kit.svg-url("<svg></svg>"); @include kit.grid(15rem, 1rem, 3); @include kit.triangle(10px, up, red); }'
    );
    expect(result).toContain("a: 2.4rem");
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
    expect(result).toContain("gap: var(--s-2, 0.8rem)");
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
