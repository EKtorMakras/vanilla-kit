import { test, expect } from "vitest";
import { truncateString, cleanUppercaseText } from "./strings.js";
test("Strings retain short text and normalize Greek accents", () => {
    expect(truncateString("hello", 10)).toBe("hello");
    expect(truncateString("hello world", 8)).toBe("hello...");
    expect(cleanUppercaseText("ΆΈΉΊΌΎΏ")).toBe("ΑΕΗΙΟΥΩ");
    expect(() => truncateString(null, 5)).toThrow();
});
