const MS_PER_SECOND = 1000;
const DEFAULT_TIMEOUT_MS = 10_000;
const TIMEOUT_MESSAGE = "Request timed out";

/**
 * Rejects after a delay. Use getJSON for cancellable HTTP requests.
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
 * Fetches JSON with a timeout and optional caller cancellation.
 * - Never throws: failures resolve to `{ data: null, error }`.
 * - Non-2xx responses count as failures.
 *
 * @param {string} url
 * @param {RequestInit & { timeoutMs?: number }} [options]
 * @returns {Promise<{ data: *, error: Error|null }>}
 *
 * @example
 * const { data, error } = await getJSON("/api/user", { timeoutMs: 5000 });
 */
export async function getJSON(url, { timeoutMs = DEFAULT_TIMEOUT_MS, ...options } = {}) {
    const controller = new AbortController();
    const signal = options.signal ? AbortSignal.any([options.signal, controller.signal]) : controller.signal;
    const timer = setTimeout(() => controller.abort(new Error(TIMEOUT_MESSAGE)), timeoutMs);

    try {
        const response = await fetch(url, { ...options, signal });

        if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);

        return { data: await response.json(), error: null };
    } catch (error) {
        return { data: null, error };
    } finally {
        clearTimeout(timer);
    }
}
