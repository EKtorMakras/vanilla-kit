import { test, vi } from "vitest";
import assert from "node:assert/strict";
import * as kit from "../../index.js";

test("Each level prints through its console method with the level label and app name in front", () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const log = kit.createLogger("Shop", { level: "trace" });

    log.info("Signed in", { id: 42 });
    log.fatal("Down");

    const [format, levelStyle, appStyle, ...rest] = info.mock.calls[0];

    assert.equal(format, "%cINF%cShop");
    assert.match(levelStyle, /background-color: green/);
    assert.match(appStyle, /background-color/);
    assert.deepEqual(rest, ["Signed in", { id: 42 }]);
    assert.equal(error.mock.calls[0][0], "%cFAT%cShop");
});

test("Levels below the threshold are silent; a logger without an app name has only the level label", () => {
    const debug = vi.spyOn(console, "debug").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const log = kit.createLogger("", { level: "warn" });

    log.debug("hidden");
    log.warn("shown");

    assert.equal(debug.mock.calls.length, 0);
    assert.equal(warn.mock.calls[0][0], "%cWRN");
    assert.throws(() => kit.createLogger("Shop", { level: "verbose" }), /level must be one of trace, debug/);
});

test("catchErrors logs uncaught errors and rejections until stopCatchingErrors", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    globalThis.window = new EventTarget();

    try {
        const log = kit.createLogger("Shop", { level: "info", catchErrors: true });
        const failure = new Error("boom");

        window.dispatchEvent(Object.assign(new Event("error"), { message: "boom", error: failure }));
        window.dispatchEvent(Object.assign(new Event("unhandledrejection"), { reason: "no network" }));
        log.stopCatchingErrors();
        window.dispatchEvent(Object.assign(new Event("error"), { message: "after" }));

        assert.deepEqual(error.mock.calls[0].slice(3), ["boom", failure]);
        assert.deepEqual(error.mock.calls[1].slice(3), ["Unhandled promise rejection", "no network"]);
        assert.equal(error.mock.calls.length, 2);
    } finally {
        delete globalThis.window;
    }
});
