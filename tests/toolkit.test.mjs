import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { compileString } from "sass";
import { JSDOM } from "jsdom";
import * as kit from "../src/index.js";
import dayjs from "dayjs";

const sassOptions = { loadPaths: [fileURLToPath(new URL("../scss", import.meta.url))] };
const css = (source) => compileString(source, sassOptions).css;

test("Every Sass public topic imports without emitting CSS", () => {
    for (const file of readdirSync(new URL("../scss", import.meta.url))) {
        assert.equal(css(`@use "${file.slice(1, -5)}";`), "", file);
    }
});
test("Consumer configuration changes spacing and radius", () => {
    const result = css(
        '@use "config" with ($space-unit: 0.5rem, $radius: 2rem); @use "index" as kit; .mine { @include kit.button(); gap: kit.space(3); }'
    );
    assert.match(result, /gap: 1.5rem/);
    assert.match(result, /border-radius: 2rem/);
    assert.doesNotMatch(result, /\.btn/);
});
test("Button keeps colors explicit and disabled selectors out of hover", () => {
    const result = css('@use "index" as kit; .mine { @include kit.button(red, white, blue, yellow); }');
    assert.match(result, /background: red/);
    assert.match(result, /background: blue/);
    assert.match(result, /color: yellow/);
    assert.match(result, /:not\(:disabled\):not\(\[aria-disabled=true\]\):hover/);
    assert.match(result, /:focus-visible/);
});
test("Layout and media tools compose with content", () => {
    const result = css(
        '@use "index" as kit; .grid { @include kit.grid(15rem); @include kit.respond(md) { gap: kit.space(8); } }'
    );
    assert.match(result, /minmax\(min\(100%, 15rem\), 1fr\)/);
    assert.match(result, /min-width: 48rem/);
    assert.match(result, /gap: 2rem/);
});
test("Function units, tokens and invalid input", () => {
    assert.match(
        css('@use "index" as kit; .x { padding: kit.rem(24px); @include kit.custom-properties((accent: red)); }'),
        /padding: 1.5rem/
    );
    assert.throws(() => css('@use "index" as kit; .x { gap: kit.space(2px); }'), /unitless/);
    assert.throws(() => css('@use "index" as kit; @include kit.respond(missing) {}'), /Unknown breakpoint/);
});
test("All JS public exports import in Node without DOM globals", () => {
    assert.equal(Object.keys(kit).length, 52);
    assert.equal(typeof kit.createElement, "function");
});
test("Array helpers handle reserved grouping keys and chunk boundaries", () => {
    assert.deepEqual(kit.arrLast([1, 2], 0), []);
    assert.deepEqual(kit.arrChunk([1, 2, 3], 2), [[1, 2], [3]]);
    assert.throws(() => kit.arrChunk([1], 0.5), /integer/);
    assert.equal(kit.arrGroupBy([{ key: "__proto__" }], "key")["__proto__"].length, 1);
});
test("URL parameter names are literal and values decode correctly", () => {
    assert.equal(kit.getParameterValue("a.b", "https://example.com/?axb=no&a.b=hello+world"), "hello world");
    assert.equal(kit.getParameterValue("missing", "https://example.com/"), null);
});
test("Relative dates work without mutating the consumer locale", () => {
    const before = dayjs.locale();
    assert.match(kit.formatRelativeDate("2025-01-03", "2025-01-01", "en"), /2 days/);
    kit.formatRelativeDate("2025-01-03", "2025-01-01", "el");
    assert.equal(dayjs.locale(), before);
    assert.equal(kit.formatDate("2025-01-01"), "2025-01-01");
    assert.ok(kit.getNextDay(-20));
    assert.throws(() => kit.getNextDay(0, 8), /cycle length/);
});
test("DOM delegation handles nested children and can unsubscribe", (context) => {
    const dom = new JSDOM('<main><button class="action"><span>Go</span></button></main>');
    context.after(() => dom.window.close());
    const parent = dom.window.document.querySelector("main");
    let count = 0;
    const stop = kit.addGlobalEventListener(
        "click",
        ".action",
        (_event, target) => {
            assert.equal(target.tagName, "BUTTON");
            count++;
        },
        parent
    );
    parent.querySelector("span").click();
    stop();
    parent.querySelector("span").click();
    assert.equal(count, 1);
});
test("CSS color references resolve and cache can be invalidated", (context) => {
    const dom = new JSDOM('<html style="--clr-primary: #ff0000"></html>');
    globalThis.getComputedStyle = dom.window.getComputedStyle.bind(dom.window);
    context.after(() => {
        delete globalThis.document;
        delete globalThis.getComputedStyle;
        dom.window.close();
        kit.clearCssVariableCache();
    });
    globalThis.document = dom.window.document;
    assert.equal(kit.resolveCssVariableColor("var(--clr-primary)"), "#ff0000");
    dom.window.document.documentElement.style.setProperty("--clr-primary", "#0000ff");
    kit.clearCssVariableCache();
    assert.equal(kit.resolveCssVariableColor("var(--clr-primary)"), "#0000ff");
});
test("Fetch success and HTTP failures use the result contract", async (context) => {
    context.mock.method(globalThis, "fetch", async () => new Response('{"ok":true}'));
    assert.deepEqual(await kit.getJSON("https://example.com"), { data: { ok: true }, error: null });
    context.mock.method(globalThis, "fetch", async () => new Response("Not JSON", { status: 503 }));
    const result = await kit.getJSON("https://example.com");
    assert.equal(result.data, null);
    assert.match(result.error.message, /503/);
});
test("Fetch timeout actually aborts the request", async (context) => {
    context.mock.method(
        globalThis,
        "fetch",
        (_url, { signal }) =>
            new Promise((_, reject) => {
                signal.addEventListener("abort", () => reject(signal.reason), { once: true });
            })
    );
    const result = await kit.getJSON("https://example.com", { timeoutMs: 5 });
    assert.match(result.error.message, /timed out/);
});
test("Playground controls exercise real utilities", async (context) => {
    const dom = new JSDOM(readFileSync(new URL("../playground/index.html", import.meta.url), "utf8"), {
        runScripts: "outside-only",
    });
    context.after(() => dom.window.close());
    const { darkenColor, truncateString } = kit;
    dom.window.darkenColor = darkenColor;
    dom.window.truncateString = truncateString;
    const script = readFileSync(new URL("../playground/main.js", import.meta.url), "utf8").replace(
        /^import .*;\n/gm,
        ""
    );
    dom.window.eval(script);
    const document = dom.window.document;
    document.querySelector("#theme-toggle").click();
    assert.equal(document.documentElement.dataset.theme, "dark");
    assert.equal(document.querySelector("#theme-toggle").getAttribute("aria-pressed"), "true");
    const accent = document.querySelector("#accent");
    accent.value = "#ff0000";
    accent.dispatchEvent(new dom.window.Event("input"));
    assert.equal(document.documentElement.style.getPropertyValue("--accent"), "#ff0000");
    assert.ok(document.querySelector("#text-result").textContent.endsWith("..."));
});
