const NUMBER_NOTATIONS = ["compact", "scientific"];

// ======== Private ======== //
/** Throws unless `value` is a number other than NaN. */
function assertNumber(value, functionName, label = "Input") {
    if (typeof value === "number" && !Number.isNaN(value)) return;

    throw new Error(`${functionName}: ${label} must be a number.`);
}

function assertString(value, functionName, message) {
    if (typeof value === "string") return;

    throw new Error(`${functionName}: ${message}`);
}

// ======== Public ======== //
/**
 * Checks if a value is a finite number.
 *
 * @param {*} value - The value to check.
 * @returns {boolean}
 *
 * @example
 * isNumber(5); // true
 * isNumber("5"); // false
 * isNumber(NaN); // false
 */
export function isNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
}

/**
 * Pads a number to two digits with a leading zero.
 *
 * @param {number} number - The number to pad.
 * @returns {string}
 *
 * @example
 * padTo2Digits(5); // "05"
 * padTo2Digits(12); // "12"
 */
export function padTo2Digits(number) {
    assertNumber(number, "padTo2Digits");

    return number.toString().padStart(2, "0");
}

/**
 * Formats a non-integer with a fixed number of decimals; integers stay as they are.
 *
 * @param {number} number - The number to format.
 * @param {number} [digits=2] - Decimal places to keep.
 * @returns {string}
 *
 * @example
 * formatDecimals(5.6789); // "5.68"
 * formatDecimals(3); // "3"
 */
export function formatDecimals(number, digits = 2) {
    assertNumber(number, "formatDecimals");

    if (Number.isInteger(number)) return number.toString();

    return number.toFixed(digits);
}

/**
 * Returns a random integer between min and max, both inclusive.
 *
 * @param {number} min - The minimum value.
 * @param {number} max - The maximum value.
 * @returns {number}
 *
 * @example
 * randomNumberBetween(1, 10); // e.g. 4
 */
export function randomNumberBetween(min, max) {
    if ([min, max].some((value) => typeof value !== "number" || Number.isNaN(value))) {
        throw new Error("randomNumberBetween: Both arguments must be numbers.");
    }

    if (min > max) {
        throw new Error(
            "randomNumberBetween: The first argument (min) must be less than or equal to the second argument (max)."
        );
    }

    return Math.floor(Math.random() * (max - min + 1) + min);
}

/**
 * Checks if a number is even.
 *
 * @param {number} number - The number to check.
 * @returns {boolean}
 *
 * @example
 * numberIsEven(4); // true
 * numberIsEven(5); // false
 */
export function numberIsEven(number) {
    assertNumber(number, "numberIsEven");

    return number % 2 === 0;
}

/**
 * Calculates the average of the given numbers.
 *
 * @param {...number} numbers - At least one number.
 * @returns {number}
 *
 * @example
 * getAverage(2, 4, 6); // 4
 */
export function getAverage(...numbers) {
    if (numbers.length === 0) {
        throw new Error("getAverage: At least one number must be provided.");
    }

    const sum = numbers.reduce((total, value) => total + value, 0);

    return sum / numbers.length;
}

/**
 * Formats a number with a compact or scientific notation.
 *
 * @param {number} number - The number to format.
 * @param {"compact"|"scientific"} notation - The notation.
 * @param {string} locale - A locale code (e.g. "en", "el").
 * @returns {string}
 *
 * @example
 * formatNumber(1000, "compact", "en"); // "1K"
 */
export function formatNumber(number, notation, locale) {
    assertNumber(number, "formatNumber");

    if (!NUMBER_NOTATIONS.includes(notation)) {
        throw new Error("formatNumber: Notation must be either 'compact' or 'scientific'.");
    }

    assertString(locale, "formatNumber", "Locale must be a string representing a valid locale.");

    return new Intl.NumberFormat(locale, { notation }).format(number);
}

/**
 * Restricts a number to a range.
 *
 * @param {number} value - The number to clamp.
 * @param {number} min - The lower bound.
 * @param {number} max - The upper bound.
 * @returns {number}
 *
 * @example
 * clampNumber(15, 0, 10); // 10
 */
export function clampNumber(value, min, max) {
    if ([value, min, max].some((argument) => typeof argument !== "number" || Number.isNaN(argument))) {
        throw new Error("clampNumber: All arguments must be valid numbers.");
    }

    return Math.max(min, Math.min(max, value));
}

/**
 * Formats a number as a localized currency string.
 *
 * @param {number} number - The amount.
 * @param {string} [currency="USD"] - An ISO currency code (e.g. "USD", "EUR").
 * @param {string} [locale="en-US"] - The locale to format with.
 * @returns {string}
 *
 * @example
 * formatCurrency(1234.56); // "$1,234.56"
 */
export function formatCurrency(number, currency = "USD", locale = "en-US") {
    assertNumber(number, "formatCurrency");
    assertString(currency, "formatCurrency", "Currency must be a string representing a valid currency code.");
    assertString(locale, "formatCurrency", "Locale must be a string representing a valid locale.");

    return new Intl.NumberFormat(locale, { currency, style: "currency" }).format(number);
}
