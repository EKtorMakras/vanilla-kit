import { test } from "vitest";
import assert from "node:assert/strict";
import * as kit from "../../index.js";
import dayjs from "dayjs";

test("Relative dates work without mutating the consumer locale", () => {
    const before = dayjs.locale();
    assert.match(kit.formatRelativeDate("2025-01-03", "2025-01-01", "en"), /2 days/);
    kit.formatRelativeDate("2025-01-03", "2025-01-01", "el");
    assert.equal(dayjs.locale(), before);
    assert.equal(kit.formatDate("2025-01-01"), "2025-01-01");
    assert.ok(kit.getNextDay(-20));
    assert.throws(() => kit.getNextDay(0, 8), /cycle length/);
});
