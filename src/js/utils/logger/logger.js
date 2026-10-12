/**
 * A small console logger: colored level labels, the app name, and levels filtered by environment.
 * - Each method is the console method itself with the labels bound in front, so the browser console
 *   links to the line that called it, not to the logger.
 * - No side effects on import; error listeners are added only with `catchErrors`.
 */
const LEVELS = ["trace", "debug", "info", "warn", "error", "fatal"];

const LEVEL_LABELS = { trace: "TRC", debug: "DBG", info: "INF", warn: "WRN", error: "ERR", fatal: "FAT" };
const LEVEL_COLORS = { trace: "grey", debug: "#444", info: "green", warn: "#c70", error: "red", fatal: "#a00" };
const CONSOLE_METHODS = { trace: "debug", debug: "debug", info: "info", warn: "warn", error: "error", fatal: "error" };

const LABEL_STYLE = "padding: 0 0.5em; margin-right: 0.5em; border-radius: 3px;";
const APP_STYLE = `color: #333; background-color: rgb(200 200 200 / 50%); ${LABEL_STYLE}`;

// ======== Private ======== //
/** Vite (and Vitest) replace import.meta.env; elsewhere it is undefined and the logger acts as production. */
function isDevelopment() {
    return import.meta.env?.DEV === true;
}

function assertLevel(level) {
    if (LEVELS.includes(level)) return;

    throw new RangeError(`createLogger: level must be one of ${LEVELS.join(", ")}, got "${level}".`);
}

function noop() {}

/** console.<method> with the level label and app name bound in front of the caller's arguments. */
function createLevelMethod(level, app) {
    const levelStyle = `color: white; background-color: ${LEVEL_COLORS[level]}; ${LABEL_STYLE}`;
    const method = console[CONSOLE_METHODS[level]];

    if (!app) return method.bind(console, `%c${LEVEL_LABELS[level]}`, levelStyle);

    return method.bind(console, `%c${LEVEL_LABELS[level]}%c${app}`, levelStyle, APP_STYLE);
}

/** Logs uncaught errors and unhandled promise rejections; returns a function that removes both listeners. */
function catchUncaughtErrors(logger) {
    const target = globalThis.window;

    if (!target) return noop;

    const onError = (event) => logger.error(event.message, event.error ?? `${event.filename}:${event.lineno}`);
    const onRejection = (event) => logger.error("Unhandled promise rejection", event.reason);

    target.addEventListener("error", onError);
    target.addEventListener("unhandledrejection", onRejection);

    return () => {
        target.removeEventListener("error", onError);
        target.removeEventListener("unhandledrejection", onRejection);
    };
}

// ======== Public ======== //
/**
 * Creates a console logger labelled with your app name.
 *
 * @param {string} [app=""] - Shown next to every message, e.g. the project name.
 * @param {Object} [options]
 * @param {"trace"|"debug"|"info"|"warn"|"error"|"fatal"} [options.level] - Lowest level printed.
 *   Default: `trace` in development (Vite `import.meta.env.DEV`), `info` otherwise.
 * @param {boolean} [options.catchErrors=false] - Also log uncaught errors and unhandled promise rejections.
 * @returns {{ trace: Function, debug: Function, info: Function, warn: Function, error: Function, fatal: Function,
 *   stopCatchingErrors: () => void }} Each method takes the same arguments as console.log.
 * @throws {RangeError} If the level is unknown.
 *
 * @example
 * export const log = createLogger("Musos Ninjas", { catchErrors: true });
 *
 * log.info("User signed in", { id: 42 }); // [INF] [Musos Ninjas] User signed in {id: 42}
 * log.debug("Cart", cart); // development only
 * log.error("Payment failed", error);
 */
export function createLogger(app = "", { level = isDevelopment() ? "trace" : "info", catchErrors = false } = {}) {
    assertLevel(level);

    const threshold = LEVELS.indexOf(level);
    const logger = { stopCatchingErrors: noop };

    for (const [index, name] of LEVELS.entries()) {
        logger[name] = index >= threshold ? createLevelMethod(name, app) : noop;
    }

    if (catchErrors) logger.stopCatchingErrors = catchUncaughtErrors(logger);

    return Object.freeze(logger);
}
