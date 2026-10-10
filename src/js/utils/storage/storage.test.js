// @vitest-environment jsdom
import { test, expect, afterEach } from "vitest";
import { getItemLs, setItemLs, updateItemLs } from "./storage.js";
afterEach(() => localStorage.clear());
test("Storage creates and updates structured values and exposes corrupt JSON", () => {
    expect(getItemLs("missing")).toBe(null);
    setItemLs("settings", { theme: "light", size: 2 });
    updateItemLs("settings", "theme", "dark");
    expect(getItemLs("settings")).toEqual({ theme: "dark", size: 2 });
    localStorage.setItem("broken", "{");
    expect(() => getItemLs("broken")).toThrow();
});
