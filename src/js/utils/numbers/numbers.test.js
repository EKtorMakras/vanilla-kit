import { test, expect } from "vitest";
import { isNumber, clampNumber, formatCurrency, getAverage } from "./numbers.js";
test("Numbers distinguish finite values and format predictable boundaries", () => {
    expect(isNumber(Infinity)).toBe(false);
    expect(isNumber("3")).toBe(false);
    expect(clampNumber(-5, 0, 10)).toBe(0);
    expect(formatCurrency(12.5, "USD", "en-US")).toBe("$12.50");
    expect(() => getAverage()).toThrow();
});
