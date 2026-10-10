const COMBINING_DIACRITICS = /[̀-ͯ]/g;

/**
 * Capitalizes the first letter and lowercases the rest.
 *
 * @param {string} text - The string to convert.
 * @returns {string}
 * @throws {Error} If the input is not a string.
 *
 * @example
 * toProperCase("hello"); // "Hello"
 * toProperCase("WORLD"); // "World"
 */
export function toProperCase(text) {
    if (typeof text !== "string") {
        throw new Error("toProperCase: Input must be a string.");
    }

    if (text.length === 0) return text;

    return text[0].toUpperCase() + text.substring(1).toLowerCase();
}

/**
 * Removes accents, e.g. for Greek uppercase text where accents are not written.
 *
 * @param {string} text - The input string.
 * @returns {string}
 *
 * @example
 * cleanUppercaseText("ÉLÉPHANT"); // "ELEPHANT"
 */
export function cleanUppercaseText(text) {
    return text.normalize("NFD").replace(COMBINING_DIACRITICS, "").normalize("NFC");
}

/**
 * Cuts a string to `maxLength` characters, suffix included.
 *
 * @param {string} text - The string to truncate.
 * @param {number} maxLength - The maximum length of the result.
 * @param {string} [suffix="..."] - Appended when the text is cut.
 * @returns {string}
 * @throws {Error} If the inputs are invalid.
 *
 * @example
 * truncateString("This is a long sentence", 10); // "This is..."
 */
export function truncateString(text, maxLength, suffix = "...") {
    if (typeof text !== "string") {
        throw new Error("truncateString: First argument must be a string.");
    }

    if (typeof maxLength !== "number" || Number.isNaN(maxLength)) {
        throw new Error("truncateString: maxLength must be a valid number.");
    }

    if (text.length <= maxLength) return text;

    return text.slice(0, maxLength - suffix.length) + suffix;
}
