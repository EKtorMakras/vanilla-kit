import "./style.scss";
import { truncateString } from "../src/strings.js";
import { darkenColor } from "../src/colors.js";

const themeButton = document.querySelector("#theme-toggle");
const accent = document.querySelector("#accent");
const textInput = document.querySelector("#sample-text");

themeButton.addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    themeButton.setAttribute("aria-pressed", String(dark));
    themeButton.textContent = dark ? "Light theme" : "Dark theme";
});
accent.addEventListener("input", () => {
    document.documentElement.style.setProperty("--accent", accent.value);
    document.documentElement.style.setProperty("--accent-hover", darkenColor(accent.value, 0.6));
    document.querySelector("#accent-value").textContent = accent.value;
});
function updateText() {
    document.querySelector("#text-result").textContent = truncateString(textInput.value, 28);
}
textInput.addEventListener("input", updateText);
updateText();
