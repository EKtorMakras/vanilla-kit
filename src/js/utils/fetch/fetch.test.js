import { test, vi } from "vitest";
import assert from "node:assert/strict";
import * as kit from "../../index.js";

test("Fetch success and HTTP failures use the result contract", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response('{"ok":true}'));
    assert.deepEqual(await kit.getJSON("https://example.com"), { data: { ok: true }, error: null });
    vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response("Not JSON", { status: 503 }));
    const result = await kit.getJSON("https://example.com");
    assert.equal(result.data, null);
    assert.match(result.error.message, /503/);
});

test("Fetch timeout actually aborts the request", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(
        (_url, { signal }) =>
            new Promise((_, reject) => {
                signal.addEventListener("abort", () => reject(signal.reason), { once: true });
            })
    );
    const result = await kit.getJSON("https://example.com", { timeoutMs: 5 });
    assert.match(result.error.message, /timed out/);
});
