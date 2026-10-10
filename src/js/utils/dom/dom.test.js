import { test } from "vitest";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import * as kit from "../../index.js";

test("DOM delegation handles nested children and can unsubscribe", (context) => {
    const dom = new JSDOM('<main><button class="action"><span>Go</span></button></main>');
    context.onTestFinished(() => dom.window.close());
    const parent = dom.window.document.querySelector("main");
    let count = 0;
    const stop = kit.addGlobalEventListener(
        "click",
        ".action",
        (_event, target) => {
            assert.equal(target.tagName, "BUTTON");
            count++;
        },
        parent
    );
    parent.querySelector("span").click();
    stop();
    parent.querySelector("span").click();
    assert.equal(count, 1);
});
