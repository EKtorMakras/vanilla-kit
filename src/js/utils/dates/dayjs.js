/** Shared Day.js instance with relative time and the Greek locale installed. */
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime.js";
import "dayjs/locale/el.js";

dayjs.extend(relativeTime);

export default dayjs;
