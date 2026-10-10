import { randomNumberBetween } from "../numbers/numbers.js";

/**
 * Returns the first element, or the first `count` elements as an array.
 *
 * @param {Array} array - The input array.
 * @param {number} [count=1] - How many elements to take from the start.
 * @returns {*} A single element when count is 1, otherwise an array.
 *
 * @example
 * arrFirst([1, 2, 3]); // 1
 * arrFirst([1, 2, 3], 2); // [1, 2]
 */
export function arrFirst(array, count = 1) {
    if (count === 1) return array[0];

    return array.slice(0, count);
}

/**
 * Returns the last element, or the last `count` elements as an array.
 *
 * @param {Array} array - The input array.
 * @param {number} [count=1] - How many elements to take from the end.
 * @returns {*} A single element when count is 1, otherwise an array.
 *
 * @example
 * arrLast([1, 2, 3]); // 3
 * arrLast([1, 2, 3], 2); // [2, 3]
 */
export function arrLast(array, count = 1) {
    if (count === 1) return array.at(-1);

    // slice(-0) would return the whole array.
    if (count === 0) return [];

    return array.slice(-count);
}

/**
 * Returns a random element.
 *
 * @param {Array} array - The input array.
 * @returns {*} A randomly selected element.
 *
 * @example
 * arrRandom([1, 2, 3]); // e.g. 2
 */
export function arrRandom(array) {
    return array[randomNumberBetween(0, array.length - 1)];
}

/**
 * Returns the unique values of one key across an array of objects.
 *
 * @param {Array<Object>} array - The input objects.
 * @param {string} key - The key to read.
 * @returns {Array} The unique values, in first-seen order.
 *
 * @example
 * arrGetUniqueObjectValues([{ id: 1 }, { id: 2 }, { id: 1 }], "id"); // [1, 2]
 */
export function arrGetUniqueObjectValues(array, key) {
    const values = array.map((item) => item[key]);

    return [...new Set(values)];
}

/**
 * Groups objects by the value of a key.
 *
 * @param {Array<Object>} array - The input objects.
 * @param {string} key - The key to group by.
 * @returns {Object} Each key value mapped to the objects that have it.
 *
 * @example
 * arrGroupBy([{ type: "a" }, { type: "b" }, { type: "a" }], "type");
 * // { a: [{ type: "a" }, { type: "a" }], b: [{ type: "b" }] }
 */
export function arrGroupBy(array, key) {
    // A Map keeps keys such as "__proto__" as ordinary groups.
    const groups = new Map();

    for (const item of array) {
        const groupName = String(item[key]);

        if (!groups.has(groupName)) groups.set(groupName, []);
        groups.get(groupName).push(item);
    }

    return Object.fromEntries(groups);
}

/**
 * Checks whether a value is an array with at least one element.
 *
 * @param {*} value - The value to check.
 * @returns {boolean}
 *
 * @example
 * arrIsNotEmpty([1, 2, 3]); // true
 * arrIsNotEmpty([]); // false
 */
export function arrIsNotEmpty(value) {
    return Array.isArray(value) && value.length > 0;
}

/**
 * Returns a shuffled copy (Fisher–Yates).
 *
 * @param {Array} array - The array to shuffle.
 * @returns {Array} A new array with the same elements in random order.
 *
 * @example
 * arrShuffle([1, 2, 3, 4]); // e.g. [3, 1, 4, 2]
 */
export function arrShuffle(array) {
    const shuffled = [...array];

    for (let index = shuffled.length - 1; index > 0; index--) {
        const swapIndex = randomNumberBetween(0, index);

        [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }

    return shuffled;
}

/**
 * Finds the minimum and maximum value of a key across an array of objects.
 *
 * @param {Array<Object>} array - The input objects.
 * @param {string} key - The key to compare.
 * @returns {{ min: *, max: * }} Both undefined for an empty array.
 *
 * @example
 * arrFindMinMaxByKey([{ value: 3 }, { value: 1 }, { value: 5 }], "value"); // { min: 1, max: 5 }
 */
export function arrFindMinMaxByKey(array, key) {
    if (array.length === 0) return { min: undefined, max: undefined };

    let min = array[0][key];
    let max = array[0][key];

    for (const item of array) {
        const value = item[key];

        if (value < min) min = value;
        if (value > max) max = value;
    }

    return { min, max };
}

/**
 * Splits an array into chunks of `size` elements; the last chunk may be shorter.
 *
 * @param {Array} array - The array to split. Non-arrays return [].
 * @param {number} size - A positive integer.
 * @returns {Array[]}
 *
 * @example
 * arrChunk([1, 2, 3, 4, 5], 2); // [[1, 2], [3, 4], [5]]
 */
export function arrChunk(array, size) {
    if (!Array.isArray(array)) return [];
    if (!Number.isInteger(size) || size <= 0) throw new RangeError("size must be a positive integer");

    const chunks = [];

    for (let start = 0; start < array.length; start += size) {
        chunks.push(array.slice(start, start + size));
    }

    return chunks;
}

/**
 * Removes all falsy values.
 *
 * @param {Array} array - The input array.
 * @returns {Array}
 *
 * @example
 * arrCompact([0, 1, false, 2, "", 3]); // [1, 2, 3]
 */
export function arrCompact(array) {
    return array.filter(Boolean);
}

/**
 * Flattens nested arrays one level deep.
 *
 * @param {Array} array - The input array.
 * @returns {Array}
 *
 * @example
 * arrFlatten([1, [2, 3], [4]]); // [1, 2, 3, 4]
 */
export function arrFlatten(array) {
    return array.flat();
}
