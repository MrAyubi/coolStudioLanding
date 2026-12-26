import "../styles/winter.scss";

const snow = document.createElement("div");
snow.className = "snowfall";
snow.setAttribute("aria-hidden", "true");
document.body.append(snow);

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function adjustSnow() {
    // Limit composited layers on large monitors and retain existing flakes on resize.
    const count = reducedMotion.matches ? 0 : Math.min(140, Math.ceil(innerWidth / 15));
    while (snow.childElementCount > count) snow.lastChild.remove();

    while (snow.childElementCount < count) {
        const flake = document.createElement("span");
        const depth = Math.random();
        const crystal = snow.childElementCount % 8 === 0;
        const size = crystal ? 12 + depth * 10 : 2 + depth * 5;
        if (crystal) flake.className = "crystal";
        flake.style.left = Math.random() * 100 + "%";
        flake.style.width = size + "em";
        flake.style.opacity = 0.32 + depth * 0.6;
        flake.style.animationDuration = 19 - depth * 11 + "s";
        flake.style.animationDelay = -Math.random() * 20 + "s";
        flake.style.setProperty("--sway", (Math.random() - 0.5) * 112 + "em");
        snow.append(flake);
    }
}

adjustSnow();
reducedMotion.addEventListener("change", adjustSnow);
window.addEventListener("resize", adjustSnow);

// Keep the animated artwork out of the page between passes.
const sleigh = new Image();
sleigh.src = new URL("../images/winter/sleigh.svg", import.meta.url).href;
sleigh.alt = "";
sleigh.className = "sleigh";
let flightTimer;

function fly() {
    document.body.append(sleigh);
    // Count from takeoff so the eight seconds in flight are part of the interval.
    flightTimer = setTimeout(fly, 30000);
}

function restartFlights() {
    clearTimeout(flightTimer);
    sleigh.remove();
    if (reducedMotion.matches || document.hidden) return;
    flightTimer = setTimeout(fly, 12000);
}

sleigh.addEventListener("animationend", () => sleigh.remove());
document.addEventListener("visibilitychange", restartFlights);
reducedMotion.addEventListener("change", restartFlights);
restartFlights();
