/**
 * Helpers for native `<dialog>` modals; style them with `kit.dialog`.
 * - The browser already handles the top layer, Escape, focus and returning focus to the opener.
 * - These add a promise for the result, buttons wired with data attributes and closing on a backdrop click.
 */
const OPEN_ATTRIBUTE = "data-dialog-open";
const CLOSE_ATTRIBUTE = "data-dialog-close";

// ======== Private ======== //
function isDialog(element) {
    return element?.localName === "dialog";
}

function requireDialog(target, caller) {
    const dialog = typeof target === "string" ? document.querySelector(target) : target;

    if (!isDialog(dialog)) throw new TypeError(`${caller}: ${target} is not a <dialog> element.`);

    return dialog;
}

// The backdrop belongs to the dialog element, so a click there targets the dialog, outside its box.
function isBackdropClick(event) {
    if (!isDialog(event.target)) return false;

    const box = event.target.getBoundingClientRect();
    const isInside =
        event.clientX >= box.left &&
        event.clientX <= box.right &&
        event.clientY >= box.top &&
        event.clientY <= box.bottom;

    return !isInside;
}

// A dialog with closedby="closerequest" or "none" opts out of closing on a backdrop click.
function closesOnBackdrop(dialog) {
    const closedBy = dialog.getAttribute("closedby");

    return closedBy === null || closedBy === "any";
}

// ======== Public ======== //
/**
 * Opens a dialog as a modal and resolves when it closes.
 *
 * @param {HTMLDialogElement|string} target - The dialog or its selector.
 * @returns {Promise<string>} The dialog's `returnValue`: the closing button's value, "" for Escape or backdrop.
 * @throws {TypeError} If the target is not a `<dialog>`.
 *
 * @example
 * const answer = await openDialog("#confirm-delete");
 *
 * if (answer === "delete") deleteItem();
 */
export function openDialog(target) {
    const dialog = requireDialog(target, "openDialog");

    return new Promise((resolve) => {
        dialog.addEventListener("close", () => resolve(dialog.returnValue), { once: true });

        if (dialog.open) return;

        dialog.returnValue = "";
        dialog.showModal();
    });
}

/**
 * Closes a dialog; `openDialog()` resolves with the return value.
 *
 * @param {HTMLDialogElement|string} target - The dialog or its selector.
 * @param {string} [returnValue] - The result, e.g. "saved".
 * @throws {TypeError} If the target is not a `<dialog>`.
 *
 * @example
 * closeDialog("#settings", "saved");
 */
export function closeDialog(target, returnValue) {
    requireDialog(target, "closeDialog").close(returnValue);
}

/**
 * Wires the dialogs under `root` with one delegated click listener.
 * - `data-dialog-open="#id"` on a button opens that dialog.
 * - `data-dialog-close` (optionally with a value) closes the dialog it is in.
 * - A click on the backdrop closes the dialog, unless it has `closedby="closerequest"` or `"none"`.
 * - A `<form method="dialog">` inside closes it natively, with the submit button's value.
 *
 * @param {Document|Element} [root=document] - Where to listen.
 * @returns {() => void} Removes the listener.
 *
 * @example
 * // <button type="button" data-dialog-open="#settings">Settings</button>
 * // <dialog id="settings">… <button type="button" data-dialog-close>Close</button></dialog>
 * initDialogs();
 */
export function initDialogs(root = document) {
    function handleClick(event) {
        const opener = event.target.closest(`[${OPEN_ATTRIBUTE}]`);
        const closer = event.target.closest(`[${CLOSE_ATTRIBUTE}]`);

        if (opener) {
            openDialog(opener.ownerDocument.querySelector(opener.getAttribute(OPEN_ATTRIBUTE)));
            return;
        }

        if (closer) {
            closer.closest("dialog")?.close(closer.getAttribute(CLOSE_ATTRIBUTE));
            return;
        }

        if (isBackdropClick(event) && closesOnBackdrop(event.target)) event.target.close();
    }

    root.addEventListener("click", handleClick);

    return () => root.removeEventListener("click", handleClick);
}
