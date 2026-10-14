// ======== Private ======== //
function requireTimedCallback(name, callback, delayMs) {
    const isDelay = Number.isFinite(delayMs) && delayMs >= 0;

    if (typeof callback !== "function") throw new TypeError(`${name}: callback must be a function.`);
    if (!isDelay) throw new TypeError(`${name}: the delay must be a number of milliseconds from 0.`);
}

// ======== Public ======== //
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

/**
 * Delays a function until calls stop for `waitMs`; only the last call runs.
 * - Use it for input that fires in bursts: typing, resize.
 *
 * @param {Function} callback - The function to delay.
 * @param {number} waitMs - Quiet time in milliseconds.
 * @returns {Function & { cancel: () => void }} The delayed function; `cancel()` drops a pending call.
 * @throws {TypeError} If the callback is not a function or the wait is not a number from 0.
 *
 * @example
 * const search = debounce((text) => fetchResults(text), 300);
 * input.addEventListener("input", () => search(input.value));
 */
export function debounce(callback, waitMs) {
    requireTimedCallback("debounce", callback, waitMs);

    let timer = null;

    function debounced(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => callback(...args), waitMs);
    }

    debounced.cancel = () => clearTimeout(timer);

    return debounced;
}

/**
 * Runs a function at most once per `intervalMs`: the first call at once, the last one at the end of the interval.
 * - Use it for continuous events that must keep reacting: scroll, pointer moves.
 *
 * @param {Function} callback - The function to limit.
 * @param {number} intervalMs - Minimum time between runs in milliseconds.
 * @returns {Function & { cancel: () => void }} The limited function; `cancel()` drops a pending call.
 * @throws {TypeError} If the callback is not a function or the interval is not a number from 0.
 *
 * @example
 * const onScroll = throttle(() => header.classList.toggle("is-stuck", window.scrollY > 0), 100);
 * window.addEventListener("scroll", onScroll, { passive: true });
 */
export function throttle(callback, intervalMs) {
    requireTimedCallback("throttle", callback, intervalMs);

    let lastRun = -Infinity;
    let timer = null;
    let pendingArgs = [];

    function run(args) {
        lastRun = Date.now();
        timer = null;
        callback(...args);
    }

    function throttled(...args) {
        const remaining = intervalMs - (Date.now() - lastRun);

        pendingArgs = args;

        if (remaining <= 0) {
            clearTimeout(timer);
            run(args);
            return;
        }

        timer ??= setTimeout(() => run(pendingArgs), remaining);
    }

    throttled.cancel = () => {
        clearTimeout(timer);
        timer = null;
    };

    return throttled;
}
