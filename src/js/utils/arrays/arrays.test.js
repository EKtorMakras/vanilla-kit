import { test } from "vitest";
import assert from "node:assert/strict";
import * as kit from "../../index.js";

test("Array helpers handle reserved grouping keys and chunk boundaries", () => {
    assert.deepEqual(kit.arrLast([1, 2], 0), []);
    assert.deepEqual(kit.arrChunk([1, 2, 3], 2), [[1, 2], [3]]);
    assert.throws(() => kit.arrChunk([1], 0.5), /integer/);
    assert.equal(kit.arrGroupBy([{ key: "__proto__" }], "key")["__proto__"].length, 1);
});
