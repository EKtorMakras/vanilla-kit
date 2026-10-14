/** Playground controls: theme toggle, live accent, palette readout, a string utility demo and a dialog. */
import "@mdi/font/css/materialdesignicons.css";
import "./style.scss";
import { clearCssVariableCache, debounce, getHexColor, initDialogs, openDialog, truncateString } from "@/js/index.js";

const PALETTE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const TRUNCATE_LENGTH = 28;
const TYPING_PAUSE_MS = 150;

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
    // The dark theme re-tints the primary scale, so the hex readout changes too.
    renderPalette();
}

function updateAccent() {
    root.style.setProperty("--clr-accent", accentInput.value);
    document.querySelector("#accent-value").textContent = accentInput.value;
}

function createSwatch(step) {
    const swatch = document.createElement("div");

    swatch.className = "swatch";
    swatch.style.backgroundColor = `var(--clr-primary-${step})`;
    swatch.style.color = `var(--clr-primary-${step}-fg)`;
    swatch.textContent = `${step} · ${getHexColor(`primary-${step}`) ?? "—"}`;

    return swatch;
}

function renderPalette() {
    document.querySelector("#palette").replaceChildren(...PALETTE_STEPS.map(createSwatch));
}

function updateText() {
    document.querySelector("#text-result").textContent = truncateString(textInput.value, TRUNCATE_LENGTH);
}

async function askToDelete() {
    const answer = await openDialog("#confirm-dialog");

    document.querySelector("#dialog-answer").textContent = answer ? `Answer: "${answer}"` : "Dismissed";
}

themeButton.addEventListener("click", toggleTheme);
accentInput.addEventListener("input", updateAccent);
textInput.addEventListener("input", debounce(updateText, TYPING_PAUSE_MS));
document.querySelector("#dialog-demo-open").addEventListener("click", askToDelete);
initDialogs();

// The indeterminate state exists only in JavaScript, not as an HTML attribute.
document.querySelector("#indeterminate").indeterminate = true;

renderPalette();
updateText();
