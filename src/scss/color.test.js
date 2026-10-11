import { test, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import chroma from "chroma-js";
const { compileString } = createRequire(import.meta.url)("sass");
const loadPaths = [fileURLToPath(new URL("./", import.meta.url))];
const css = (source) =>
    compileString(`@use "index" as kit; ${source}`, { loadPaths }).css.replace(/\/\*[\s\S]*?\*\/\n?/g, "");

test("WCAG reference ratios and explicit failure for unsuitable input", () => {
    expect(css(".x { ratio: kit.contrast(black, white); }")).toContain("ratio: 21");
    expect(css(".x { color: kit.fg-color(white); }")).toContain("color: #000");
    expect(() => css(".x { color: kit.fg-color(#777, #888, #999); }")).toThrow(/Neither foreground/);
    expect(() => css(".x { color: kit.fg-color(rgba(0,0,0,.5)); }")).toThrow(/opaque/);
    expect(() => css(".x { color: kit.fg-color(var(--brand)); }")).toThrow(/opaque/);
});

test.each(["#7357e8", "#ffff00", "#007777", "#777777", "#000000", "#ffffff"])(
    "%s scale keeps the base at 500, darkens step by step and every fg color passes 4.5:1",
    (base) => {
        const result = css(
            `:root { @include kit.custom-properties(kit.color-tokens("brand", kit.color-scale(${base})), "clr-"); }`
        );
        const values = Object.fromEntries(
            [...result.matchAll(/--clr-([\w-]+):\s*([^;]+);/g)].map((match) => [match[1], match[2]])
        );
        expect(Object.keys(values)).toHaveLength(22);
        expect(chroma(values["brand-500"]).hex()).toBe(base);
        let lastLuminance = Infinity;
        for (const step of [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]) {
            const background = values[`brand-${step}`];
            expect(chroma.contrast(background, values[`brand-${step}-fg`])).toBeGreaterThanOrEqual(4.5);
            expect(chroma(background).luminance()).toBeLessThanOrEqual(lastLuminance + 1e-9);
            lastLuminance = chroma(background).luminance();
        }
    }
);

test("Custom steps and names stay consumer owned", () => {
    const result = css(
        '.theme { @include kit.custom-properties(kit.color-tokens("accent", kit.color-scale(red, (base: 0%, pale: 80%)))); }'
    );
    expect(result).toContain("--accent-base: red");
    expect(result).toContain("--accent-pale-fg:");
    expect(result).not.toContain("--accent-500");
});

test("Scales keep the base notation and print whole rgb channels, so JS color parsers can read them", () => {
    const result = css('.x { @include kit.custom-properties(kit.color-scale(hsl(173, 58%, 39%)), "s-"); }');

    expect(result).toContain("--s-500: hsl(173, 58%, 39%)");
    expect(result).not.toMatch(/rgb\([^)]*\./);
});
