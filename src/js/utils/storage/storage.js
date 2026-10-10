/**
 * localStorage helpers that store JSON.
 * - Storage and JSON errors reach the caller.
 */

/**
 * Reads and parses a stored value.
 *
 * @param {string} key
 * @returns {*} The parsed value, or null when the key is missing.
 *
 * @example
 * const user = getItemLs("userData");
 */
export function getItemLs(key) {
    return JSON.parse(localStorage.getItem(key));
}

/**
 * Stores a value as JSON.
 *
 * @param {string} key
 * @param {*} value
 *
 * @example
 * setItemLs("userData", { name: "Alice" });
 */
export function setItemLs(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

/**
 * Sets one property of a stored object, creating the object when missing.
 *
 * @param {string} key
 * @param {string} property
 * @param {*} value
 *
 * @example
 * updateItemLs("userData", "name", "Alice");
 */
export function updateItemLs(key, property, value) {
    const stored = getItemLs(key) || {};

    stored[property] = value;
    setItemLs(key, stored);
}
