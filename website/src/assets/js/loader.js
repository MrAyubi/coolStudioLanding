import loader_01 from "url:../images/loader/01.webp";
import loader_02 from "url:../images/loader/02.webp";
import loader_03 from "url:../images/loader/03.webp";
import loader_04 from "url:../images/loader/04.webp";
import loader_05 from "url:../images/loader/05.webp";
import loader_06 from "url:../images/loader/06.webp";
import loader_07 from "url:../images/loader/07.webp";
import loader_08 from "url:../images/loader/08.webp";
import loader_09 from "url:../images/loader/09.webp";
import loader_10 from "url:../images/loader/10.webp";
import loader_11 from "url:../images/loader/11.webp";
import loader_12 from "url:../images/loader/12.webp";
import loader_13 from "url:../images/loader/13.webp";
import loader_14 from "url:../images/loader/14.webp";
import loader_15 from "url:../images/loader/15.webp";
import loader_16 from "url:../images/loader/16.webp";
import loader_17 from "url:../images/loader/17.webp";
import loader_18 from "url:../images/loader/18.webp";
import loader_19 from "url:../images/loader/19.webp";
import loader_20 from "url:../images/loader/20.webp";
import loader_21 from "url:../images/loader/21.webp";
import loader_22 from "url:../images/loader/22.webp";
import loader_23 from "url:../images/loader/23.webp";
import loader_24 from "url:../images/loader/24.webp";
import loader_25 from "url:../images/loader/25.webp";
import loader_26 from "url:../images/loader/26.webp";
import loader_27 from "url:../images/loader/27.webp";
import loader_28 from "url:../images/loader/28.webp";
import loader_29 from "url:../images/loader/29.webp";
import loader_30 from "url:../images/loader/30.webp";


// =========================================================
// ALL LOADER IMAGES
// =========================================================

const loaderImages = [
    loader_01,
    loader_02,
    loader_03,
    loader_04,
    loader_05,
    loader_06,
    loader_07,
    loader_08,
    loader_09,
    loader_10,
    loader_11,
    loader_12,
    loader_13,
    loader_14,
    loader_15,
    loader_16,
    loader_17,
    loader_18,
    loader_19,
    loader_20,
    loader_21,
    loader_22,
    loader_23,
    loader_24,
    loader_25,
    loader_26,
    loader_27,
    loader_28,
    loader_29,
    loader_30
];


// =========================================================
// CONFIGURATION
// =========================================================

const SEQUENCE_DURATION = 4000;
const FINAL_PAUSE = 0;
const LOGO_DURATION = 1500;
const EXIT_DURATION = 900;

const FAILSAFE_TIME = 10000;


// =========================================================
// DOM
// =========================================================

function initLoader() {

    const loader = document.querySelector("#site-loader");
    const frame = document.querySelector("#loader-frame");

    if (!loader || !frame) {
        console.warn("Site loader elements not found.");
        return;
    }


    if (document.documentElement.classList.contains('skip-loader')) {
        loader.classList.add('is-hidden');
        return;
    }

    // =====================================================
    // STATE
    // =====================================================

    let loaderFinished = false;
    // =====================================================
    // LOCK PAGE SCROLL
    // =====================================================

    const html = document.documentElement;
    const body = document.body;

    const originalHtmlOverflow = html.style.overflow;
    const originalBodyOverflow = body.style.overflow;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";


    // =====================================================
    // Show decoded artwork progressively. A slow frame must never block the rest.
    const sequence = frame.closest(".site-loader__sequence");
    const ready = new Map();
    const frameDuration = SEQUENCE_DURATION / loaderImages.length;
    let startTime;
    let lastIndex = -1;
    let shown = -1;
    let finished = false;

    function finish() {
        if (finished) return;
        finished = true;
        clearTimeout(failsafe);
        ready.clear();
        setTimeout(showLogo, FINAL_PAUSE);
    }

    function render(now) {
        if (finished) return;
        const elapsed = Math.max(0, now - startTime);
        if (elapsed >= SEQUENCE_DURATION) return finish();

        const index = Math.floor(elapsed / frameDuration);
        if (index !== lastIndex) {
            lastIndex = index;
            // Keep the intended order when possible. On slow connections,
            // cycle through available images rather than leaving a blank frame.
            let next = index;
            if (!ready.has(next)) {
                const available = Array.from(ready.keys());
                next = available[(available.indexOf(shown) + 1) % available.length];
            }
            if (next !== shown) {
                shown = next;
                frame.src = ready.get(next).src;
                sequence.style.setProperty("--artwork", `url("${frame.src}")`);
            }
        }
        requestAnimationFrame(render);
    }

    const failsafe = setTimeout(finish, FAILSAFE_TIME);
    loaderImages.forEach((src, index) => {
        const image = new Image();
        image.onload = async () => {
            if (finished) return;
            try {
                await image.decode?.();
            } catch {
                // A successfully loaded image may still reject an explicit decode.
            }
            if (finished) return;
            ready.set(index, image);
            if (startTime === undefined) {
                startTime = performance.now();
                render(startTime);
            }
        };
        image.src = index === 0 ? frame.src : src;
    });

    // =====================================================
    // SHOW LOGO
    // =====================================================

    function showLogo() {

        if (loaderFinished) {
            return;
        }


        loader.classList.add("is-logo-visible");


        // Give the logo time to appear.

        setTimeout(() => {

            exitLoader();

        }, LOGO_DURATION);
    }


    // =====================================================
    // EXIT LOADER
    // =====================================================

    function exitLoader() {

        if (loaderFinished) {
            return;
        }


        loaderFinished = true;


        // Start CSS fade-out.

        loader.classList.add("is-exiting");


        // Wait for CSS transition.

        setTimeout(() => {

            loader.classList.add("is-hidden");

            // Restore scrolling.

            html.style.overflow =
                originalHtmlOverflow;

            body.style.overflow =
                originalBodyOverflow;


            // Completely remove it from interaction.

            loader.style.display = "none";


        }, EXIT_DURATION);
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLoader, { once: true });
} else {
    initLoader();
}
