/**
 * Theme switching for the themes of `kit.theme`: stores the choice, sets `<html data-theme>`, announces it.
 * - Without a stored choice the system preference picks `dark` or `light` when they exist, else the first theme.
 * - Every change dispatches a "themechange" event on `document` with `detail: { theme }`.
 */
import { clearCssVariableCache } from "../colors/colors.js";

const THEME_EVENT = "themechange";
const DARK_QUERY = "(prefers-color-scheme: dark)";

// ======== Private ======== //
function requireThemes(themes) {
    const isNameList = Array.isArray(themes) && themes.length > 0 && themes.every((name) => typeof name === "string");

    if (!isNameList) throw new TypeError("createThemeSwitcher: themes must be a non-empty array of theme names.");
}

function systemTheme(themes) {
    const preferred = window.matchMedia(DARK_QUERY).matches ? "dark" : "light";

    return themes.includes(preferred) ? preferred : themes[0];
}

// ======== Public ======== //
/**
 * Creates the theme functions of an app.
 *
 * @param {string[]} themes - Theme names from `$themes`; the first one is the fallback.
 * @param {{ storageKey?: string, attribute?: string }} [options]
 *   - `storageKey` ["theme"]: the localStorage key. Use one per app: apps on the same localhost share storage.
 *   - `attribute` ["data-theme"]: the `<html>` attribute; it must match `$theme-attribute`.
 * @returns {{ themes: string[], getTheme: () => string, setTheme: (theme: string) => string,
 *   cycleTheme: () => string, initTheme: () => string }}
 *   - `getTheme()`: the stored theme, else the system one.
 *   - `setTheme(theme)`: stores and applies a theme; throws for a name not in `themes`.
 *   - `cycleTheme()`: applies and stores the next theme.
 *   - `initTheme()`: applies the current theme without storing it; call it once at startup.
 * @throws {TypeError} If `themes` is not a non-empty array of names.
 *
 * @example
 * export const { getTheme, setTheme, cycleTheme, initTheme } = createThemeSwitcher(["light", "dark", "sepia"], {
 *     storageKey: "my-app:theme",
 * });
 *
 * initTheme();
 * themeButton.addEventListener("click", cycleTheme);
 * document.addEventListener("themechange", (event) => redrawChart(event.detail.theme));
 */
export function createThemeSwitcher(themes, { storageKey = "theme", attribute = "data-theme" } = {}) {
    requireThemes(themes);

    function applyTheme(theme) {
        document.documentElement.setAttribute(attribute, theme);
        clearCssVariableCache();
        document.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { theme } }));

        return theme;
    }

    function getTheme() {
        const stored = localStorage.getItem(storageKey);

        return themes.includes(stored) ? stored : systemTheme(themes);
    }

    function setTheme(theme) {
        if (!themes.includes(theme)) {
            throw new RangeError(`setTheme: unknown theme "${theme}". Use one of: ${themes.join(", ")}.`);
        }

        localStorage.setItem(storageKey, theme);

        return applyTheme(theme);
    }

    function cycleTheme() {
        const next = themes[(themes.indexOf(getTheme()) + 1) % themes.length];

        return setTheme(next);
    }

    function initTheme() {
        return applyTheme(getTheme());
    }

    return Object.freeze({ themes: [...themes], getTheme, setTheme, cycleTheme, initTheme });
}
