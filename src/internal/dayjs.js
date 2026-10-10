import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime.js";
import "dayjs/locale/el.js";
dayjs.extend(relativeTime);
export default dayjs;
