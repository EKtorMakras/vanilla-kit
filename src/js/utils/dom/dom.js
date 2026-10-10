const WHITESPACE = /\s+/;

// ======== Private ======== //
function applyElementOption(element, key, value) {
    if (key === "class") {
        element.classList.add(...String(value).split(WHITESPACE).filter(Boolean));
        return;
    }

    if (key === "dataset") {
        Object.assign(element.dataset, value);
        return;
    }

    if (key === "text") {
        element.textContent = value;
        return;
    }

    element.setAttribute(key, value);
}

// ======== Public ======== //
/**
 * Adds one delegated listener on `parent` for events coming from `selector` matches.
 *
 * @param {string} [type="click"] - The event type.
 * @param {string} selector - CSS selector for the targets.
 * @param {(event: Event, target: Element) => void} callback - Receives the event and the matched element.
 * @param {Element|Document} [parent=document] - Where the listener is attached.
 * @param {AddEventListenerOptions} [options] - Passed to addEventListener.
 * @returns {() => void} Removes the listener.
 *
 * @example
 * const stop = addGlobalEventListener("click", ".btn", (event, button) => console.log(button));
 */
export function addGlobalEventListener(type = "click", selector, callback, parent = document, options) {
    const listener = (event) => {
        const target = event.target?.closest?.(selector);

        if (!target || !parent.contains(target)) return;

        callback(event, target);
    };

    parent.addEventListener(type, listener, options);

    return () => parent.removeEventListener(type, listener, options);
}

/**
 * Returns the matching element, or all matches as an array.
 *
 * @param {string} selector - CSS selector.
 * @param {boolean} [multiple=false] - Return every match as an array.
 * @param {Element|Document} [parent=document] - Search root.
 * @returns {Element|Element[]}
 * @throws {Error} When nothing matches a single-element query.
 *
 * @example
 * getDomElement("#header");
 * getDomElement(".card", true);
 */
export function getDomElement(selector, multiple = false, parent = document) {
    if (multiple) return [...parent.querySelectorAll(selector)];

    const element = parent.querySelector(selector);

    if (!element) throw new Error("no element selected");

    return element;
}

/**
 * Creates an element from trusted HTML with one root element.
 *
 * @param {string} html - Trusted markup. Never pass user input.
 * @returns {Element}
 *
 * @example
 * createHtmlElement('<div class="box">Hello</div>');
 */
export function createHtmlElement(html) {
    const template = document.createElement("template");

    // Leading whitespace would otherwise become the first child.
    template.innerHTML = html.trim();

    return template.content.firstElementChild;
}

/**
 * Creates an element from options.
 * - `class`: space-separated class names.
 * - `dataset`: an object of data-* values.
 * - `text`: text content.
 * - Any other key becomes an attribute.
 *
 * @param {Object} [options={}]
 * @param {string} [type="div"] - The tag name.
 * @returns {Element}
 *
 * @example
 * createElement({ class: "btn", text: "Click me", id: "submit" }, "button");
 */
export function createElement(options = {}, type = "div") {
    const element = document.createElement(type);

    for (const [key, value] of Object.entries(options)) {
        applyElementOption(element, key, value);
    }

    return element;
}

/**
 * Removes every child element (text nodes are kept).
 *
 * @param {Element} parent
 *
 * @example
 * deleteChildElements(document.querySelector("#container"));
 */
export function deleteChildElements(parent) {
    while (parent.lastElementChild) {
        parent.lastElementChild.remove();
    }
}

/**
 * Checks if an element matching the selector exists.
 *
 * @param {string} selector - CSS selector.
 * @param {Element|Document} [parent=document] - Search root.
 * @returns {boolean}
 *
 * @example
 * elementExists("#nav");
 */
export function elementExists(selector, parent = document) {
    return parent.querySelector(selector) !== null;
}
