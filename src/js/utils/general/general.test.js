import { test, vi } from "vitest";
import assert from "node:assert/strict";
import * as kit from "../../index.js";

test("URL parameter names are literal and values decode correctly", () => {
    assert.equal(kit.getParameterValue("a.b", "https://example.com/?axb=no&a.b=hello+world"), "hello world");
    assert.equal(kit.getParameterValue("missing", "https://example.com/"), null);
});

test("debounce runs only the last call after the wait and can be cancelled", (context) => {
    vi.useFakeTimers();
    context.onTestFinished(() => vi.useRealTimers());
    const calls = [];
    const save = kit.debounce((value) => calls.push(value), 100);

    save("a");
    vi.advanceTimersByTime(50);
    save("b");
    vi.advanceTimersByTime(99);
    assert.deepEqual(calls, []);
    vi.advanceTimersByTime(1);
    assert.deepEqual(calls, ["b"]);

    save("c");
    save.cancel();
    vi.advanceTimersByTime(200);
    assert.deepEqual(calls, ["b"]);
    assert.throws(() => kit.debounce("not a function", 10), /callback must be a function/);
});

test("throttle runs the first call at once and the latest one at the end of the interval", (context) => {
    vi.useFakeTimers();
    context.onTestFinished(() => vi.useRealTimers());
    const calls = [];
    const track = kit.throttle((value) => calls.push(value), 100);

    track(1);
    track(2);
    track(3);
    assert.deepEqual(calls, [1]);
    vi.advanceTimersByTime(100);
    assert.deepEqual(calls, [1, 3]);
    vi.advanceTimersByTime(100);
    track(4);
    assert.deepEqual(calls, [1, 3, 4]);
    assert.throws(() => kit.throttle(() => {}, -1), /from 0/);
});
