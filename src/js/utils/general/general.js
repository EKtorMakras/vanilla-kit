/**
 * Escapes plain text for an HTML text node.
 * - Not an HTML, attribute or URL sanitizer.
 *
 * @param {string} text - The raw user input.
 * @returns {string} The HTML-escaped string.
 *
 * @example
 * sanitizeInput('<script>alert("XSS")</script>'); // '&lt;script&gt;alert("XSS")&lt;/script&gt;'
 */
export function sanitizeInput(text) {
    const container = document.createElement("div");

    container.textContent = text;

    return container.innerHTML;
}

/**
 * Copies text to the clipboard.
 *
 * @param {string} text - The text to copy.
 * @returns {Promise<void>}
 *
 * @example
 * await copyToClipboard("Copied!");
 */
export function copyToClipboard(text) {
    return navigator.clipboard.writeText(text);
}

/**
 * Reads a query parameter from a URL.
 *
 * @param {string} name - The parameter name.
 * @param {string} [url=window.location.href] - The URL to read.
 * @returns {string|null} The decoded value, "" for a parameter without value, null when missing.
 *
 * @example
 * // https://example.com/?user=alice
 * getParameterValue("user"); // "alice"
 * getParameterValue("missing"); // null
 */
export function getParameterValue(name, url = window.location.href) {
    return new URL(url).searchParams.get(name);
}
