/**
 * Reads theme colors from `--clr-*` CSS variables on the root element.
 * - Lookups are cached; call clearCssVariableCache() after a theme change.
 * - Missing variables and unconvertible colors log a warning and return null.
 */
import chroma from "chroma-js";

const COLOR_VARIABLE_PREFIX = "clr";
const CSS_VARIABLE_REFERENCE = /^var\(\s*--[\w-]+\s*\)$/;
const COLOR_VARIABLE_NAME = new RegExp(`^var\\(\\s*--${COLOR_VARIABLE_PREFIX}-([\\w-]+)\\s*\\)$`);

const cssVariableCache = new Map();

// ======== Private ======== //
function convertVariable(colorName, format, formatName) {
    const value = getCssColorVariable(colorName);

    if (!value) return null;

    try {
        return format(chroma(value));
    } catch (error) {
        console.warn({ error }, `Failed to convert '${value}' to ${formatName}.`);
        return null;
    }
}

// ======== Public ======== //
// *** Reading variables

/**
 * Returns the value of `--clr-<name>` on the root element.
 *
 * @param {string} colorName - The name without the `--clr-` prefix.
 * @returns {string|null} The raw CSS value, or null when the variable is not defined.
 *
 * @example
 * getCssColorVariable("primary"); // "hsl(300, 48%, 14%)"
 */
export function getCssColorVariable(colorName) {
    if (!colorName) {
        console.warn(`getCssColorVariable: Invalid color name '${colorName}'`);
        return null;
    }

    if (cssVariableCache.has(colorName)) return cssVariableCache.get(colorName);

    const variable = `--${COLOR_VARIABLE_PREFIX}-${colorName}`;
    const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || null;

    if (!value) console.warn(`getCssColorVariable: CSS variable ${variable} is not defined.`);

    cssVariableCache.set(colorName, value);

    return value;
}

/**
 * Empties the lookup cache. Call it after changing themes.
 *
 * @example
 * document.documentElement.dataset.theme = "dark";
 * clearCssVariableCache();
 */
export function clearCssVariableCache() {
    cssVariableCache.clear();
}

/**
 * Resolves a `var(--clr-*)` reference to its value; any other color is returned unchanged.
 *
 * @param {string} color - A color or a `var(--clr-*)` reference.
 * @returns {string}
 *
 * @example
 * resolveCssVariableColor("var(--clr-primary)"); // "#331233"
 * resolveCssVariableColor("#ff0000"); // "#ff0000"
 */
export function resolveCssVariableColor(color) {
    if (typeof color !== "string" || !CSS_VARIABLE_REFERENCE.test(color)) return color;

    const colorName = color.match(COLOR_VARIABLE_NAME)?.[1];

    if (!colorName) {
        console.warn(`resolveCssVariableColor: '${color}' is not a --${COLOR_VARIABLE_PREFIX}-* variable.`);
        return color;
    }

    return getCssColorVariable(colorName) ?? color;
}

// *** Formatting

/**
 * Returns a `var()` reference, after checking that the variable exists.
 *
 * @param {string} colorName - The name without the `--clr-` prefix.
 * @returns {string|null}
 *
 * @example
 * getColor("primary"); // "var(--clr-primary)"
 */
export function getColor(colorName) {
    if (!getCssColorVariable(colorName)) return null;

    return `var(--${COLOR_VARIABLE_PREFIX}-${colorName})`;
}

/**
 * Returns the variable's color as hex, e.g. for canvas or chart libraries that cannot read CSS variables.
 *
 * @param {string} colorName - The name without the `--clr-` prefix.
 * @returns {string|null}
 *
 * @example
 * getHexColor("primary"); // "#331233"
 */
export function getHexColor(colorName) {
    return convertVariable(colorName, (color) => color.hex(), "HEX");
}

/**
 * Returns the variable's color as `rgb()` or `rgba()`.
 *
 * @param {string} colorName - The name without the `--clr-` prefix.
 * @returns {string|null}
 *
 * @example
 * getRgbColor("primary"); // "rgb(51 18 51)"
 */
export function getRgbColor(colorName) {
    return convertVariable(colorName, (color) => color.css(), "RGB");
}
