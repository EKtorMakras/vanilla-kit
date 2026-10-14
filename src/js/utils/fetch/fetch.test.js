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

test("Object bodies go out as JSON; HTTP errors keep the status and the server's answer", async () => {
    const requests = [];

    vi.spyOn(globalThis, "fetch").mockImplementation(async (url, options) => {
        requests.push(options);
        return new Response('{"errors":{"email":"taken"}}', { status: 422 });
    });

    const { data, error } = await kit.postJSON("https://example.com/users", { email: "a@b.c" });

    assert.equal(data, null);
    assert.equal(error.status, 422);
    assert.deepEqual(error.data, { errors: { email: "taken" } });
    assert.equal(requests[0].method, "POST");
    assert.equal(requests[0].body, '{"email":"a@b.c"}');
    assert.equal(requests[0].headers.get("Content-Type"), "application/json");
});

test("FormData is sent as given and an empty answer is null data", async () => {
    const form = new FormData();
    let sent;

    vi.spyOn(globalThis, "fetch").mockImplementation(async (url, options) => {
        sent = options;
        return new Response(null, { status: 204 });
    });

    assert.deepEqual(await kit.requestJSON("https://example.com", { method: "PUT", body: form }), {
        data: null,
        error: null,
    });
    assert.equal(sent.body, form);
    assert.equal(sent.headers.has("Content-Type"), false);
});
