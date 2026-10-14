import { test } from "vitest";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import * as kit from "../../index.js";

const PAGE = `
    <button id="opener" data-dialog-open="#confirm">Delete</button>
    <dialog id="confirm"><p>Sure?</p><button data-dialog-close="delete">Delete</button></dialog>
    <dialog id="locked" closedby="closerequest"></dialog>`;

// jsdom has no showModal() or close(); these follow the spec's attribute and event behavior.
function page(context) {
    const dom = new JSDOM(PAGE);
    const { HTMLDialogElement, Event } = dom.window;

    context.onTestFinished(() => dom.window.close());
    HTMLDialogElement.prototype.showModal = function showModal() {
        this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(returnValue) {
        if (!this.open) return;
        if (returnValue !== undefined) this.returnValue = returnValue;
        this.removeAttribute("open");
        this.dispatchEvent(new Event("close"));
    };

    return dom.window.document;
}

test("openDialog resolves with the value of the button that closed it", async (context) => {
    const document = page(context);
    const dialog = document.querySelector("#confirm");
    const stop = kit.initDialogs(document);
    const answer = kit.openDialog(dialog);

    assert.equal(dialog.open, true);
    document.querySelector("[data-dialog-close]").click();
    assert.equal(await answer, "delete");
    stop();
});

test("Data attributes open dialogs and a backdrop click closes them unless closedby opts out", (context) => {
    const document = page(context);
    const { MouseEvent } = document.defaultView;
    const confirm = document.querySelector("#confirm");
    const locked = document.querySelector("#locked");
    const backdropClick = () => new MouseEvent("click", { bubbles: true, clientX: 500, clientY: 500 });
    const stop = kit.initDialogs(document);

    document.querySelector("#opener").click();
    assert.equal(confirm.open, true);
    confirm.querySelector("p").dispatchEvent(backdropClick());
    assert.equal(confirm.open, true);
    confirm.dispatchEvent(backdropClick());
    assert.equal(confirm.open, false);

    kit.openDialog(locked);
    locked.dispatchEvent(backdropClick());
    assert.equal(locked.open, true);

    stop();
    kit.closeDialog(locked);
    assert.throws(() => kit.openDialog(document.querySelector("p")), /not a <dialog>/);
});
