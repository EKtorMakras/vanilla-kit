import { test, vi } from "vitest";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import * as kit from "../src/js/index.js";

const IMPORT_STATEMENT = /^import[\s\S]*?;\n/gm;

test("Playground controls exercise real utilities", () => {
    const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
    const dom = new JSDOM(html, { runScripts: "outside-only" });
    const document = dom.window.document;

    // Library functions run in Node's scope and read the DOM through these globals.
    globalThis.document = document;
    globalThis.getComputedStyle = dom.window.getComputedStyle.bind(dom.window);
    vi.spyOn(console, "warn").mockImplementation(() => {});

    try {
        Object.assign(dom.window, kit);
        dom.window.eval(readFileSync(new URL("./main.js", import.meta.url), "utf8").replace(IMPORT_STATEMENT, ""));

        document.querySelector("#theme-toggle").click();
        assert.equal(document.documentElement.dataset.theme, "dark");
        assert.equal(document.querySelector("#theme-toggle").getAttribute("aria-pressed"), "true");

        const accent = document.querySelector("#accent");

        accent.value = "#ff0000";
        accent.dispatchEvent(new dom.window.Event("input"));
        assert.equal(document.documentElement.style.getPropertyValue("--clr-accent"), "#ff0000");

        assert.equal(document.querySelectorAll(".swatch").length, 11);
        assert.ok(document.querySelector("#text-result").textContent.endsWith("..."));
    } finally {
        delete globalThis.document;
        delete globalThis.getComputedStyle;
        kit.clearCssVariableCache();
        dom.window.close();
    }
});
