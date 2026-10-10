/** Playground controls: theme toggle, live accent, palette readout and a string utility demo. */
import "@mdi/font/css/materialdesignicons.css";
import "./style.scss";
import { clearCssVariableCache, getHexColor, truncateString } from "../src/js/index.js";

const PALETTE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const TRUNCATE_LENGTH = 28;

const root = document.documentElement;
const themeButton = document.querySelector("#theme-toggle");
const accentInput = document.querySelector("#accent");
const textInput = document.querySelector("#sample-text");

function toggleTheme() {
    const isDark = root.dataset.theme !== "dark";

    root.dataset.theme = isDark ? "dark" : "light";
    themeButton.setAttribute("aria-pressed", String(isDark));
    themeButton.textContent = isDark ? "Light theme" : "Dark theme";
    clearCssVariableCache();
}

function updateAccent() {
    root.style.setProperty("--accent", accentInput.value);
    document.querySelector("#accent-value").textContent = accentInput.value;
}

function createSwatch(step) {
    const swatch = document.createElement("div");

    swatch.className = "swatch";
    swatch.style.backgroundColor = `var(--clr-brand-${step})`;
    swatch.style.color = `var(--clr-brand-${step}-fg)`;
    swatch.textContent = `${step} · ${getHexColor(`brand-${step}`) ?? "—"}`;

    return swatch;
}

function renderPalette() {
    document.querySelector("#palette").replaceChildren(...PALETTE_STEPS.map(createSwatch));
}

function updateText() {
    document.querySelector("#text-result").textContent = truncateString(textInput.value, TRUNCATE_LENGTH);
}

themeButton.addEventListener("click", toggleTheme);
accentInput.addEventListener("input", updateAccent);
textInput.addEventListener("input", updateText);

updateAccent();
renderPalette();
updateText();
