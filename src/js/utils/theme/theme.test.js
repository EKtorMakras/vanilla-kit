import { test, vi } from "vitest";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import * as kit from "../../index.js";

function browser(context, { prefersDark = false } = {}) {
    const dom = new JSDOM("<html></html>", { url: "https://example.com/" });
    const events = [];

    context.onTestFinished(() => dom.window.close());
    vi.stubGlobal("window", { matchMedia: () => ({ matches: prefersDark }) });
    vi.stubGlobal("document", dom.window.document);
    vi.stubGlobal("localStorage", dom.window.localStorage);
    vi.stubGlobal("CustomEvent", dom.window.CustomEvent);
    context.onTestFinished(() => vi.unstubAllGlobals());
    dom.window.document.addEventListener("themechange", (event) => events.push(event.detail.theme));

    return { root: dom.window.document.documentElement, storage: dom.window.localStorage, events };
}

test("Theme switcher falls back to the system theme, then stores, applies and announces changes", (context) => {
    const { root, storage, events } = browser(context, { prefersDark: true });
    const switcher = kit.createThemeSwitcher(["light", "dark", "sepia"], { storageKey: "app:theme" });

    assert.equal(switcher.initTheme(), "dark");
    assert.equal(root.dataset.theme, "dark");
    assert.equal(storage.getItem("app:theme"), null);

    assert.equal(switcher.cycleTheme(), "sepia");
    assert.equal(switcher.cycleTheme(), "light");
    assert.equal(storage.getItem("app:theme"), "light");
    assert.deepEqual(events, ["dark", "sepia", "light"]);
});

test("Theme switcher ignores stale stored names and rejects unknown themes", (context) => {
    const { root, storage } = browser(context);
    const switcher = kit.createThemeSwitcher(["sepia", "night"], { attribute: "data-mode" });

    storage.setItem("theme", "removed-theme");
    assert.equal(switcher.initTheme(), "sepia");
    assert.equal(root.getAttribute("data-mode"), "sepia");
    assert.throws(() => switcher.setTheme("dark"), /unknown theme "dark".*sepia, night/);
    assert.throws(() => kit.createThemeSwitcher([]), /non-empty array/);
});
