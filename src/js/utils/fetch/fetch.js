/**
 * JSON requests that never throw: every call resolves to `{ data, error }`.
 * - A timeout aborts the request; a caller's own `signal` can abort it too.
 * - Non-2xx responses are errors with `status` and the parsed response body as `data`.
 */
const MS_PER_SECOND = 1000;
const DEFAULT_TIMEOUT_MS = 10_000;
const TIMEOUT_MESSAGE = "Request timed out";
const JSON_TYPE = "application/json";

// ======== Private ======== //

// Plain objects and arrays become JSON; FormData, Blob, URLSearchParams and strings are sent as given.
function isJsonBody(body) {
    if (Array.isArray(body)) return true;

    return body !== null && typeof body === "object" && Object.getPrototypeOf(body) === Object.prototype;
}

function withJsonHeaders(options) {
    const headers = new Headers(options.headers);

    if (!headers.has("Accept")) headers.set("Accept", JSON_TYPE);

    if (!isJsonBody(options.body)) return { ...options, headers };

    if (!headers.has("Content-Type")) headers.set("Content-Type", JSON_TYPE);

    return { ...options, headers, body: JSON.stringify(options.body) };
}

// An empty body (204, 205) is null; an error body that is not JSON is kept as text.
async function readBody(response) {
    const text = await response.text();

    if (!text) return null;

    try {
        return JSON.parse(text);
    } catch (error) {
        if (response.ok) throw new Error("Response is not JSON", { cause: error });

        return text;
    }
}

function httpError(response, body) {
    const error = new Error(`HTTP ${response.status} ${response.statusText}`.trim());

    error.status = response.status;
    error.data = body;

    return error;
}

// ======== Public ======== //
/**
 * Rejects after a delay. Use requestJSON for cancellable HTTP requests.
 *
 * @param {number} seconds
 * @returns {Promise<never>}
 *
 * @example
 * await Promise.race([work(), timeout(5)]);
 */
export function timeout(seconds) {
    return new Promise((_, reject) => {
        setTimeout(() => reject(new Error(TIMEOUT_MESSAGE)), seconds * MS_PER_SECOND);
    });
}

/**
 * Sends a request and reads a JSON answer, with a timeout.
 * - A plain object or array `body` is sent as JSON with `Content-Type: application/json`.
 * - `Accept: application/json` is added unless you set it.
 *
 * @param {string} url
 * @param {Omit<RequestInit, "body"> & { body?: *, timeoutMs?: number }} [options] - fetch options, plus:
 *   - `body`: an object or array (sent as JSON) or any fetch body;
 *   - `timeoutMs` [10000]: aborts the request after this time.
 * @returns {Promise<{ data: *, error: Error|null }>} `data` is null for an empty answer and on errors.
 *   An HTTP error has `error.status` and `error.data` (the server's answer, e.g. validation messages).
 *
 * @example
 * const { data, error } = await requestJSON("/api/users/7", { method: "PATCH", body: { name: "Alice" } });
 *
 * if (error?.status === 422) showErrors(error.data);
 */
export async function requestJSON(url, { timeoutMs = DEFAULT_TIMEOUT_MS, ...options } = {}) {
    const controller = new AbortController();
    const signal = options.signal ? AbortSignal.any([options.signal, controller.signal]) : controller.signal;
    const timer = setTimeout(() => controller.abort(new Error(TIMEOUT_MESSAGE)), timeoutMs);

    try {
        const response = await fetch(url, { ...withJsonHeaders(options), signal });
        const body = await readBody(response);

        if (!response.ok) throw httpError(response, body);

        return { data: body, error: null };
    } catch (error) {
        return { data: null, error };
    } finally {
        clearTimeout(timer);
    }
}

/**
 * GETs JSON. Same options and result as requestJSON.
 *
 * @param {string} url
 * @param {RequestInit & { timeoutMs?: number }} [options]
 * @returns {Promise<{ data: *, error: Error|null }>}
 *
 * @example
 * const { data, error } = await getJSON("/api/user", { timeoutMs: 5000 });
 */
export function getJSON(url, options = {}) {
    return requestJSON(url, { ...options, method: "GET" });
}

/**
 * POSTs a body (an object is sent as JSON) and reads the JSON answer. Same result as requestJSON.
 *
 * @param {string} url
 * @param {*} body - An object or array (sent as JSON), or FormData and any other fetch body.
 * @param {RequestInit & { timeoutMs?: number }} [options]
 * @returns {Promise<{ data: *, error: Error|null }>}
 *
 * @example
 * const { data, error } = await postJSON("/api/login", { email, password });
 */
export function postJSON(url, body, options = {}) {
    return requestJSON(url, { ...options, method: "POST", body });
}
