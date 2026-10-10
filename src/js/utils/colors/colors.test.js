import { test, expect, vi } from "vitest";
import { JSDOM } from "jsdom";
import * as kit from "./colors.js";

function useRootStyle(context, style) {
    const dom = new JSDOM(`<html style="${style}"></html>`);

    globalThis.document = dom.window.document;
    globalThis.getComputedStyle = dom.window.getComputedStyle.bind(dom.window);
    vi.spyOn(console, "warn").mockImplementation(() => {});

    context.onTestFinished(() => {
        delete globalThis.document;
        delete globalThis.getComputedStyle;
        dom.window.close();
        kit.clearCssVariableCache();
    });

    return dom.window.document.documentElement;
}

test("CSS color references resolve and the cache can be invalidated", (context) => {
    const root = useRootStyle(context, "--clr-primary: #ff0000");

    expect(kit.resolveCssVariableColor("var(--clr-primary)")).toBe("#ff0000");

    root.style.setProperty("--clr-primary", "#0000ff");
    expect(kit.resolveCssVariableColor("var(--clr-primary)")).toBe("#ff0000");

    kit.clearCssVariableCache();
    expect(kit.resolveCssVariableColor("var(--clr-primary)")).toBe("#0000ff");
    expect(kit.resolveCssVariableColor("#123456")).toBe("#123456");
});

test("Variables convert to var(), hex and rgb; missing or invalid ones return null", (context) => {
    useRootStyle(context, "--clr-primary: hsl(0, 100%, 50%); --clr-broken: not-a-color");

    expect(kit.getColor("primary")).toBe("var(--clr-primary)");
    expect(kit.getHexColor("primary")).toBe("#ff0000");
    expect(kit.getRgbColor("primary")).toBe("rgb(255 0 0)");
    expect(kit.getColor("missing")).toBeNull();
    expect(kit.getHexColor("missing")).toBeNull();
    expect(kit.getHexColor("broken")).toBeNull();
});
