
"use strict";

// ==========================================
// CHATO FITNESS
// REPETICIONES OBJETIVO Y TIMER DE DESCANSO
// ==========================================

// ==========================================
// REPETICIONES OBJETIVO
// ==========================================

const timerOriginalStartWorkout = startWorkout;

startWorkout = function (routineId) {

    const previousWorkout = data.activeWorkout;

    timerOriginalStartWorkout(routineId);

    if (previousWorkout || !data.activeWorkout) return;

    updateData(() => {
        data.activeWorkout.exercises.forEach(item => {
            item.sets.forEach(set => {
                set.reps = "";
                set.done = false;
            });
        });
    });

    renderActiveWorkout();
};

function applyRepPlaceholders() {

    if (!data.activeWorkout) return;

    document.querySelectorAll(
        '#entrenar input[data-field="reps"]'
    ).forEach(input => {

        const item = data.activeWorkout.exercises[
            Number(input.dataset.ex)
        ];

        if (!item) return;

        input.placeholder =
            `${item.minReps}–${item.maxReps}`;

        input.inputMode = "numeric";
        input.classList.add("target-reps-input");
    });
}

// ==========================================
// CONFIGURACION DEL CRONOMETRO
// ==========================================

const REST_STORAGE_KEY = "chatoFitness_restTimer_v1";

let restTimer = {
    duration: 120,
    remaining: 120,
    endAt: null,
    running: false
};

let restAudio = null;

function loadRestTimer() {

    try {
        const saved = JSON.parse(
            localStorage.getItem(REST_STORAGE_KEY)
            || "null"
        );

        if (
            saved &&
            Number.isFinite(saved.duration) &&
            saved.duration >= 1 &&
            saved.duration <= 86400
        ) {
            restTimer = {
                duration: saved.duration,
                remaining: Number.isFinite(saved.remaining)
                    ? Math.max(0, saved.remaining)
                    : saved.duration,
                endAt: Number.isFinite(saved.endAt)
                    ? saved.endAt
                    : null,
                running: saved.running === true &&
                    Number.isFinite(saved.endAt)
            };
        }

    } catch (error) {
        console.warn("No se pudo recuperar el timer.");
    }
}

function saveRestTimer() {

    try {
        localStorage.setItem(
            REST_STORAGE_KEY,
            JSON.stringify(restTimer)
        );
    } catch (error) {
        console.warn("No se pudo guardar el timer.");
    }
}

loadRestTimer();

// ==========================================
// ESTILOS
// ==========================================

function installTimerStyles() {

    if ($("rest-timer-styles")) return;

    const style = document.createElement("style");

    style.id = "rest-timer-styles";

    style.textContent = `
        .target-reps-input::placeholder {
            color: #94A3B8;
            opacity: 0.45;
        }

        #rest-timer-fab {
            position: fixed;
            right: 16px;
            bottom: calc(
                88px + env(safe-area-inset-bottom, 0px)
            );
            z-index: 500;
            min-width: 58px;
            min-height: 58px;
            padding: 10px;
            border-radius: 18px;
            background: #D4AF37;
            color: #0B0D12;
            box-shadow: 0 5px 25px rgba(0,0,0,.4);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 3px;
            font-weight: 800;
        }

        #rest-timer-fab.running {
            box-shadow: 0 0 20px rgba(212,175,55,.3);
        }

        #rest-timer-fab.finished {
            background: #22C55E;
        }

        #rest-timer-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,.65);
            backdrop-filter: blur(3px);
            z-index: 1000;
            opacity: 0;
            visibility: hidden;
            transition: opacity .25s ease,
                        visibility .25s ease;
        }

        #rest-timer-backdrop.open {
            opacity: 1;
            visibility: visible;
        }

        #rest-timer-panel {
            position: fixed;
            top: 0;
            right: 0;
            bottom: 0;
            width: min(360px, 92vw);
            background: #161A23;
            border-left: 1px solid #292F3B;
            z-index: 1001;
            padding: 24px 20px;
            padding-top: max(
                24px,
                env(safe-area-inset-top, 0px)
            );
            padding-bottom: max(
                24px,
                env(safe-area-inset-bottom, 0px)
            );
            overflow-y: auto;
            overscroll-behavior: contain;
            transform: translateX(105%);
            visibility: hidden;
            transition: transform .3s ease,
                        visibility .3s ease;
            box-shadow: -10px 0 40px rgba(0,0,0,.4);
        }

        #rest-timer-panel.open {
            transform: translateX(0);
            visibility: visible;
        }

        .rest-timer-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 24px;
        }

        .rest-timer-header h3 {
            margin: 0;
            color: #D4AF37;
        }

        .rest-timer-close {
            width: 40px;
            height: 40px;
            border-radius: 10px;
            background: #202632;
            color: #F1F5F9;
            font-size: 22px;
        }

        .rest-timer-circle {
            position: relative;
            width: 220px;
            max-width: 100%;
            aspect-ratio: 1;
            margin: 20px auto;
        }

        .rest-timer-circle svg {
            width: 100%;
            height: 100%;
        }

        .rest-timer-center {
            position: absolute;
            inset: 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
        }

        #rest-timer-display {
            font-size: 48px;
            font-weight: 900;
            font-variant-numeric: tabular-nums;
            line-height: 1.2;
            color: #F1F5F9;
        }

        #rest-timer-status {
            font-size: 11px;
            color: #94A3B8;
            letter-spacing: 2px;
            margin-top: 8px;
        }

        .rest-timer-presets {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
            margin: 16px 0;
        }

        .rest-preset {
            background: #0B0D12;
            border: 1px solid #292F3B;
            color: #F1F5F9;
            border-radius: 10px;
            padding: 12px 4px;
            font-size: 13px;
            font-weight: 600;
        }

        .rest-preset.selected {
            color: #D4AF37;
            border-color: #D4AF37;
            background: rgba(212,175,55,.08);
        }

        .rest-adjustments {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            margin: 16px 0;
        }

        .rest-adjustments button {
            background: #202632;
            border: 1px solid #292F3B;
            color: #F1F5F9;
            padding: 12px;
            border-radius: 10px;
        }

        .rest-timer-actions {
            display: flex;
            flex-direction: column;
            gap: 10px;
            margin-top: 20px;
        }

        .rest-custom-time {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
        }

        @media (prefers-reduced-motion: reduce) {
            #rest-timer-panel,
            #rest-timer-backdrop {
                transition: none;
            }
        }
    `;

    document.head.appendChild(style);
}

// ==========================================
// CALCULO DEL TIEMPO
// ==========================================

function getRestRemaining() {

    if (restTimer.running && restTimer.endAt) {

        return Math.max(
            0,
            Math.ceil(
                (restTimer.endAt - Date.now()) / 1000
            )
        );
    }

    return Math.max(0, restTimer.remaining);
}

function formatRestTime(seconds) {

    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return String(minutes).padStart(2, "0") +
        ":" +
        String(secs).padStart(2, "0");
}

// ==========================================
// SONIDO DE FINALIZACION
// ==========================================

function prepareRestAudio() {

    try {

        const AudioContext =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AudioContext) return;

        if (!restAudio) {
            restAudio = new AudioContext();
        }

        if (restAudio.state === "suspended") {
            restAudio.resume().catch(() => {});
        }

    } catch (error) {
        console.warn("Audio no disponible.");
    }
}

function playRestSound() {

    try {

        if (restAudio &&
            restAudio.state === "running") {

            const now = restAudio.currentTime;

            [660, 880, 1100].forEach((frequency, index) => {

                const oscillator =
                    restAudio.createOscillator();

                const gain = restAudio.createGain();

                const start = now + index * 0.22;

                oscillator.type = "sine";
                oscillator.frequency.value = frequency;

                gain.gain.setValueAtTime(0.001, start);

                gain.gain.exponentialRampToValueAtTime(
                    0.18,
                    start + 0.03
                );

                gain.gain.exponentialRampToValueAtTime(
                    0.001,
                    start + 0.20
                );

                oscillator.connect(gain);
                gain.connect(restAudio.destination);

                oscillator.start(start);
                oscillator.stop(start + 0.22);
            });
        }

        if (navigator.vibrate) {
            navigator.vibrate([200, 100, 200]);
        }

    } catch (error) {
        console.warn("Aviso de descanso no disponible.");
    }
}

// ==========================================
// CONTROLES DEL CRONOMETRO
// ==========================================

function setRestDuration(seconds) {

    if (!Number.isFinite(seconds) ||
        seconds < 1 ||
        seconds > 86400) return;

    if (
        restTimer.running &&
        !confirm("¿Reiniciar el descanso actual?")
    ) return;

    restTimer.duration = Math.round(seconds);
    restTimer.remaining = restTimer.duration;
    restTimer.running = false;
    restTimer.endAt = null;

    saveRestTimer();
    refreshRestTimer();
}

function toggleRestTimer() {

    prepareRestAudio();

    if (restTimer.running) {

        restTimer.remaining = getRestRemaining();
        restTimer.running = false;
        restTimer.endAt = null;

    } else {

        if (restTimer.remaining <= 0) {
            restTimer.remaining = restTimer.duration;
        }

        restTimer.endAt =
            Date.now() + restTimer.remaining * 1000;

        restTimer.running = true;
    }

    saveRestTimer();
    refreshRestTimer();
}

function resetRestTimer() {

    restTimer.running = false;
    restTimer.endAt = null;
    restTimer.remaining = restTimer.duration;

    saveRestTimer();
    refreshRestTimer();
}

function adjustRestTime(amount) {

    const remaining = Math.min(
        86400,
        Math.max(0, getRestRemaining() + amount)
    );

    restTimer.remaining = remaining;

    if (restTimer.running) {

        restTimer.endAt =
            Date.now() + remaining * 1000;

        if (remaining === 0) {
            finishRestTimer();
            return;
        }
    }

    saveRestTimer();
    refreshRestTimer();
}

function finishRestTimer() {

    restTimer.running = false;
    restTimer.remaining = 0;
    restTimer.endAt = null;

    saveRestTimer();
    playRestSound();
    refreshRestTimer();
}

// ==========================================
// INTERFAZ DEL CRONOMETRO
// ==========================================

function createRestTimer() {

    if ($("rest-timer-panel")) return;

    installTimerStyles();

    const wrapper = document.createElement("div");

    wrapper.id = "rest-timer-wrapper";

    wrapper.innerHTML = `

        <button id="rest-timer-fab"
            aria-label="Abrir cronómetro de descanso"
            aria-expanded="false"
            hidden>

            <svg viewBox="0 0 24 24"
                width="25" height="25"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round">

                <circle cx="12" cy="13" r="8"/>
                <path d="M10 2h4"/>
                <path d="M12 5V2"/>
                <path d="M12 9v4l3 2"/>
                <path d="M18 5l2 2"/>

            </svg>

            <span id="rest-fab-time"
                style="font-size:11px">
                02:00
            </span>

        </button>

        <div id="rest-timer-backdrop"></div>

        <aside id="rest-timer-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rest-panel-title"
            aria-hidden="true"
            inert>

            <div class="rest-timer-header">

                <h3 id="rest-panel-title">
                    Cronómetro de descanso
                </h3>

                <button id="rest-close"
                    class="rest-timer-close"
                    aria-label="Cerrar cronómetro">
                    ×
                </button>

            </div>

            <div class="rest-timer-circle">

                <svg viewBox="0 0 220 220"
                    aria-hidden="true">

                    <circle
                        cx="110"
                        cy="110"
                        r="98"
                        fill="none"
                        stroke="#292F3B"
                        stroke-width="8"
                    />

                    <circle
                        id="rest-timer-ring"
                        cx="110"
                        cy="110"
                        r="98"
                        fill="none"
                        stroke="#D4AF37"
                        stroke-width="8"
                        stroke-linecap="round"
                        stroke-dasharray="615.75"
                        stroke-dashoffset="0"
                        transform="rotate(-90 110 110)"
                    />

                </svg>

                <div class="rest-timer-center">

                    <div id="rest-timer-display">
                        02:00
                    </div>

                    <div id="rest-timer-status"
                        role="status">
                        LISTO
                    </div>

                </div>

            </div>

            <p style="
                text-align:center;
                font-size:13px;
                margin-bottom:20px
            ">
                Recupérate para tu siguiente serie.
            </p>

            <h3>Tiempo de descanso</h3>

            <div class="rest-timer-presets">

                ${[
                    [60, "1 min"],
                    [90, "1:30"],
                    [120, "2 min"],
                    [180, "3 min"],
                    [240, "4 min"],
                    [300, "5 min"]
                ].map(([seconds, label]) => `
                    <button class="rest-preset"
                        data-rest-duration="${seconds}">
                        ${label}
                    </button>
                `).join("")}

            </div>

            <h3>Tiempo personalizado</h3>

            <form id="rest-custom-form">

                <div class="rest-custom-time">

                    <div>
                        <label for="rest-minutes">
                            Minutos
                        </label>

                        <input id="rest-minutes"
                            type="number"
                            min="0" max="1440"
                            value="2" required>
                    </div>

                    <div>
                        <label for="rest-seconds">
                            Segundos
                        </label>

                        <input id="rest-seconds"
                            type="number"
                            min="0" max="59"
                            value="0" required>
                    </div>

                </div>

                <button class="btn-secondary"
                    style="width:100%"
                    type="submit">
                    Aplicar tiempo
                </button>

            </form>

            <div class="rest-adjustments">

                <button id="rest-minus">
                    − 30 seg
                </button>

                <button id="rest-plus">
                    + 30 seg
                </button>

            </div>

            <div class="rest-timer-actions">

                <button id="rest-toggle"
                    class="btn-primary">
                    INICIAR DESCANSO
                </button>

                <button id="rest-reset"
                    class="btn-secondary">
                    Reiniciar
                </button>

            </div>

            <p style="
                font-size:11px;
                text-align:center;
                margin-top:24px
            ">
                Puedes cerrar este panel.
                El descanso seguirá contando.
            </p>

        </aside>

    `;

    document.body.appendChild(wrapper);

    $("rest-timer-fab").onclick = openRestPanel;
    $("rest-close").onclick = closeRestPanel;
    $("rest-timer-backdrop").onclick = closeRestPanel;

    $("rest-toggle").onclick = toggleRestTimer;
    $("rest-reset").onclick = resetRestTimer;

    $("rest-minus").onclick = () => adjustRestTime(-30);
    $("rest-plus").onclick = () => adjustRestTime(30);

    document.querySelectorAll("[data-rest-duration]")
        .forEach(button => {

            button.onclick = () => {

                setRestDuration(
                    Number(button.dataset.restDuration)
                );

                updateRestCustomInputs();
            };
        });

    $("rest-custom-form").onsubmit = event => {

        event.preventDefault();

        const minutes = Number($("rest-minutes").value);
        const seconds = Number($("rest-seconds").value);

        const total = minutes * 60 + seconds;

        if (!Number.isInteger(total) ||
            total < 1 ||
            total > 86400) {

            alert("Introduce un tiempo válido.");
            return;
        }

        setRestDuration(total);
    };

    document.addEventListener("keydown", event => {

        const panel = $("rest-timer-panel");

        if (!panel?.classList.contains("open")) return;

        if (event.key === "Escape") {
            closeRestPanel();
        }

        if (event.key === "Tab") {

            const elements = [
                ...panel.querySelectorAll(
                    "button:not([disabled]), input:not([disabled])"
                )
            ];

            const first = elements[0];
            const last = elements.at(-1);

            if (event.shiftKey &&
                document.activeElement === first) {

                event.preventDefault();
                last?.focus();

            } else if (
                !event.shiftKey &&
                document.activeElement === last
            ) {

                event.preventDefault();
                first?.focus();
            }
        }
    });

    updateRestCustomInputs();
    refreshRestTimer();
}

function updateRestCustomInputs() {

    if (!$("rest-minutes")) return;

    $("rest-minutes").value =
        Math.floor(restTimer.duration / 60);

    $("rest-seconds").value =
        restTimer.duration % 60;
}

// ==========================================
// PANEL DESLIZANTE
// ==========================================

let previousBodyOverflow = "";

function openRestPanel() {

    prepareRestAudio();

    const panel = $("rest-timer-panel");

    if (!panel || panel.classList.contains("open")) return;

    previousBodyOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    panel.inert = false;
    panel.setAttribute("aria-hidden", "false");

    panel.classList.add("open");
    $("rest-timer-backdrop").classList.add("open");

    $("rest-timer-fab").setAttribute(
        "aria-expanded", "true"
    );

    $("app").inert = true;
    document.querySelector(".bottom-nav").inert = true;

    $("rest-close").focus();

    refreshRestTimer();
}

function closeRestPanel() {

    const panel = $("rest-timer-panel");

    if (!panel?.classList.contains("open")) return;

    panel.classList.remove("open");
    $("rest-timer-backdrop").classList.remove("open");

    $("app").inert = false;
    document.querySelector(".bottom-nav").inert = false;

    $("rest-timer-fab").setAttribute(
        "aria-expanded", "false"
    );

    document.body.style.overflow = previousBodyOverflow;

    if (!$("rest-timer-fab").hidden) {
        $("rest-timer-fab").focus();
    } else {
        document.activeElement?.blur();
    }

    panel.inert = true;
    panel.setAttribute("aria-hidden", "true");
}

// ==========================================
// ACTUALIZACION VISUAL
// ==========================================

function refreshRestTimer() {

    const display = $("rest-timer-display");

    if (!display) return;

    const remaining = getRestRemaining();

    const formatted = formatRestTime(remaining);

    display.textContent = formatted;

    $("rest-fab-time").textContent = formatted;

    const finished =
        remaining === 0 && !restTimer.running;

    $("rest-timer-status").textContent =
        finished
            ? "DESCANSO COMPLETADO"
            : restTimer.running
                ? "DESCANSANDO"
                : remaining === restTimer.duration
                    ? "LISTO"
                    : "PAUSADO";

    display.style.color =
        finished ? "#22C55E" : "#F1F5F9";

    $("rest-toggle").textContent =
        restTimer.running
            ? "PAUSAR"
            : finished
                ? "NUEVO DESCANSO"
                : remaining === restTimer.duration
                    ? "INICIAR DESCANSO"
                    : "CONTINUAR";

    const circumference = 2 * Math.PI * 98;

    const progress = Math.max(
        0,
        Math.min(
            1,
            remaining / restTimer.duration
        )
    );

    const ring = $("rest-timer-ring");

    ring.setAttribute(
        "stroke-dashoffset",
        circumference * (1 - progress)
    );

    ring.setAttribute(
        "stroke",
        finished ? "#22C55E" : "#D4AF37"
    );

    $("rest-timer-fab").classList.toggle(
        "running",
        restTimer.running
    );

    $("rest-timer-fab").classList.toggle(
        "finished",
        finished
    );

    document.querySelectorAll("[data-rest-duration]")
        .forEach(button => {

            button.classList.toggle(
                "selected",
                Number(button.dataset.restDuration) ===
                    restTimer.duration
            );
        });
}

function updateRestTimerVisibility() {

    const button = $("rest-timer-fab");

    if (!button) return;

    const trainingPage = $("entrenar");

    const visible =
        Boolean(data.activeWorkout) &&
        !trainingPage.hidden;

    button.hidden = !visible;

    if (!visible) {
        closeRestPanel();
    }
}

// ==========================================
// INTEGRACION CON LA APP
// ==========================================

const timerOriginalRenderActiveWorkout =
    renderActiveWorkout;

renderActiveWorkout = function () {

    timerOriginalRenderActiveWorkout();

    applyRepPlaceholders();
    updateRestTimerVisibility();
};

const timerOriginalRenderWorkout =
    renderWorkout;

renderWorkout = function () {

    timerOriginalRenderWorkout();

    updateRestTimerVisibility();
};

const timerOriginalShowPage = showPage;

showPage = function (pageId) {

    timerOriginalShowPage(pageId);

    updateRestTimerVisibility();
};

const timerOriginalFinishWorkout =
    finishWorkout;

finishWorkout = function () {

    const previousCount = data.workouts.length;

    timerOriginalFinishWorkout();

    if (data.workouts.length > previousCount) {
        resetRestTimer();
        updateRestTimerVisibility();
    }
};

function tickRestTimer() {

    if (
        restTimer.running &&
        getRestRemaining() <= 0
    ) {
        finishRestTimer();
        return;
    }

    refreshRestTimer();
}

// ==========================================
// INICIALIZACION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    createRestTimer();

    applyRepPlaceholders();
    updateRestTimerVisibility();

    tickRestTimer();

    setInterval(tickRestTimer, 250);

    document.addEventListener(
        "visibilitychange",
        tickRestTimer
    );

    window.addEventListener(
        "pageshow",
        tickRestTimer
    );
});
