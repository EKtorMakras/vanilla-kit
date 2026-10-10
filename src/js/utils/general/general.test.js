import { test } from "vitest";
import assert from "node:assert/strict";
import * as kit from "../../index.js";

test("URL parameter names are literal and values decode correctly", () => {
    assert.equal(kit.getParameterValue("a.b", "https://example.com/?axb=no&a.b=hello+world"), "hello world");
    assert.equal(kit.getParameterValue("missing", "https://example.com/"), null);
});
