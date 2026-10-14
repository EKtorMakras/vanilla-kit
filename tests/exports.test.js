import { test } from "vitest";
import assert from "node:assert/strict";
import * as kit from "@/js/index.js";

const ONE_EXPORT_PER_FAMILY = [
    "arrChunk",
    "getHexColor",
    "formatDate",
    "openDialog",
    "createElement",
    "getJSON",
    "sanitizeInput",
    "createLogger",
    "formatCurrency",
    "getItemLs",
    "truncateString",
    "createThemeSwitcher",
];

test("Every JS utility family imports in Node without DOM globals", () => {
    for (const name of ONE_EXPORT_PER_FAMILY) {
        assert.equal(typeof kit[name], "function", name);
    }
});
