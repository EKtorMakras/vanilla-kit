/** Reject after a delay; use getJSON for cancellable HTTP requests. */
export function timeout(seconds) {
    return new Promise((_, reject) => setTimeout(() => reject(new Error("Request timed out")), seconds * 1000));
}

/** Fetch JSON with cancellation. Failures return { data: null, error }. */
export async function getJSON(url, { timeoutMs = 10000, ...options } = {}) {
    const controller = new AbortController();
    const signal = options.signal ? AbortSignal.any([options.signal, controller.signal]) : controller.signal;
    const timer = setTimeout(() => controller.abort(new Error("Request timed out")), timeoutMs);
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
