import dayjs from "./dayjs.js";

const DAY_ABBREVIATIONS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const DAYS_PER_WEEK = DAY_ABBREVIATIONS.length;
const ISO_DATE_FORMAT = "YYYY-MM-DD";

// ======== Private ======== //
/** Modulo that stays positive for negative offsets. */
function wrapIndex(index, length) {
    return ((index % length) + length) % length;
}

// ======== Public ======== //
/**
 * Returns the abbreviation of the day `offset` days after tomorrow.
 *
 * @param {number} offset - Days to skip after tomorrow.
 * @param {number} [length=7] - Cycle length, from 1 to 7.
 * @returns {string} e.g. "MON".
 * @throws {RangeError} If the arguments are not valid integers.
 *
 * @example
 * getNextDay(0); // "TUE" when today is Sunday
 * getNextDay(2); // "THU" when today is Sunday
 */
export function getNextDay(offset, length = DAYS_PER_WEEK) {
    if (!Number.isInteger(offset) || !Number.isInteger(length) || length < 1 || length > DAYS_PER_WEEK) {
        throw new RangeError("getNextDay requires an integer offset and a cycle length from 1 to 7.");
    }

    const tomorrow = dayjs().day() + 1;

    return DAY_ABBREVIATIONS[wrapIndex(tomorrow + offset, length)];
}

/**
 * Formats a date as "YYYY-MM-DD".
 *
 * @param {Date} [date=new Date()] - The date to format.
 * @returns {string}
 * @throws {Error} If the date is invalid.
 *
 * @example
 * formatDate(new Date("2025-04-12")); // "2025-04-12"
 */
export function formatDate(date = new Date()) {
    const day = dayjs(date);

    if (!day.isValid()) throw new Error("formatDate: Invalid Date object.");

    return day.format(ISO_DATE_FORMAT);
}

/**
 * Returns a localized relative time between two dates.
 *
 * @param {Date} toDate - The target date.
 * @param {Date} [fromDate=new Date()] - The base date.
 * @param {string} [locale="en"] - A loaded Day.js locale ("en" or "el").
 * @returns {string} e.g. "in 3 days" or "2 weeks ago".
 * @throws {Error} If a date is invalid or the locale is not a string.
 *
 * @example
 * formatRelativeDate(new Date("2025-04-10"), new Date("2025-04-12")); // "2 days ago"
 */
export function formatRelativeDate(toDate, fromDate = new Date(), locale = "en") {
    const target = dayjs(toDate);
    const base = dayjs(fromDate);

    if (!target.isValid() || !base.isValid()) {
        throw new Error("formatRelativeDate: Invalid Date object(s).");
    }

    if (typeof locale !== "string") throw new TypeError("locale must be a string");

    return target.locale(locale).from(base);
}

/**
 * Checks if two dates fall on the same calendar day.
 *
 * @param {Date} firstDate
 * @param {Date} secondDate
 * @returns {boolean}
 *
 * @example
 * isSameDay(new Date("2025-04-12"), new Date("2025-04-12")); // true
 */
export function isSameDay(firstDate, secondDate) {
    return dayjs(firstDate).isSame(dayjs(secondDate), "day");
}

/**
 * Returns midnight of the first day of the date's week.
 *
 * @param {Date} [date=new Date()] - Any day in the week.
 * @param {number} [weekStart=0] - First day of the week (0 = Sunday, 1 = Monday…).
 * @returns {Date}
 *
 * @example
 * getStartOfWeek(new Date("2025-04-10"), 1); // Monday 2025-04-07 00:00
 */
export function getStartOfWeek(date = new Date(), weekStart = 0) {
    const day = dayjs(date);
    const daysSinceWeekStart = wrapIndex(day.day() - weekStart, DAYS_PER_WEEK);

    return day.subtract(daysSinceWeekStart, "day").startOf("day").toDate();
}

/**
 * Returns a new date with `days` added; negative values subtract.
 *
 * @param {Date} date - The base date.
 * @param {number} days - Days to add.
 * @returns {Date}
 *
 * @example
 * addDays(new Date("2025-04-10"), 3); // 2025-04-13
 */
export function addDays(date, days) {
    return dayjs(date).add(days, "day").toDate();
}
