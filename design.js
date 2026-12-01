
"use strict";

// ==========================================
// CHATO FITNESS 2.0
// DASHBOARD PREMIUM DE ENTRENAMIENTO
// ==========================================

function designIcon(name, size = 24) {

    const icons = {
        dumbbell: `
            <path d="m6.5 6.5 11 11"/>
            <path d="m21 21-1-1M3 3l1 1"/>
            <path d="m18 22 4-4M2 6l4-4"/>
            <path d="m3 10 7-7M14 21l7-7"/>
        `,
        play: `
            <path d="m8 5 12 7-12 7z"/>
        `,
        settings: `
            <circle cx="12" cy="12" r="3"/>
            <path d="M12 2v4M12 18v4
                M2 12h4M18 12h4
                M5 5l3 3M16 16l3 3
                M5 19l3-3M16 8l3-3"/>
        `,
        flame: `
            <path d="M12 22c5 0 8-3 8-8
                0-4-3-7-5-9
                0 4-2 5-3 6
                1-5-2-8-3-9
                0 5-5 8-5 13
                0 4 3 7 8 7z"/>
        `,
        check: `
            <path d="m5 12 4 4L19 6"/>
        `,
        plus: `
            <path d="M12 5v14M5 12h14"/>
        `,
        trend: `
            <path d="m3 17 7-7 4 4 7-9"/>
            <path d="M15 5h6v6"/>
        `,
        legs: `
            <path d="M8 3h8l-1 8
                3 10h-5l-1-8
                -1 8H6l3-10z"/>
        `,
        calendar: `
            <rect x="3" y="5" width="18"
                height="16" rx="3"/>
            <path d="M7 2v6M17 2v6M3 10h18"/>
        `
    };

    return `
        <svg viewBox="0 0 24 24"
            width="${size}"
            height="${size}"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            style="flex-shrink:0">
            ${icons[name] || icons.dumbbell}
        </svg>
    `;
}

// ==========================================
// ACTIVIDAD SEMANAL
// ==========================================

function designLocalDate(date) {

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
}

function getDesignWeek() {

    const now = new Date();

    const monday = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        12
    );

    monday.setDate(
        monday.getDate() -
        ((monday.getDay() + 6) % 7)
    );

    const labels = [
        "L", "M", "X", "J", "V", "S", "D"
    ];

    return labels.map((label, index) => {

        const date = new Date(monday);

        date.setDate(
            monday.getDate() + index
        );

        const dateString = designLocalDate(date);

        const workouts = data.workouts.filter(
            workout => workout.date === dateString
        );

        return {
            label,
            date: dateString,
            completed: workouts.length > 0,
            current: dateString === today(),
            workouts: workouts.length
        };
    });
}

function renderDesignWeeklySummary() {

    const stats = getWeeklyStats();
    const days = getDesignWeek();

    return `
        <div class="weekly-summary">

            <div style="
                display:flex;
                align-items:center;
                justify-content:space-between;
                margin-bottom:16px
            ">
                <p style="
                    font-size:10px;
                    font-weight:800;
                    letter-spacing:1.5px
                ">
                    ACTIVIDAD SEMANAL
                </p>

                <span style="color:var(--gold)">
                    ${designIcon("flame", 23)}
                </span>
            </div>

            <div style="
                display:grid;
                grid-template-columns:1fr 1fr;
                gap:14px
            ">

                <div>
                    <div class="stat-value">
                        ${stats.workouts}
                    </div>

                    <p style="font-size:12px">
                        Entrenamientos
                    </p>
                </div>

                <div>
                    <div class="stat-value">
                        ${stats.sets}
                    </div>

                    <p style="font-size:12px">
                        Series completadas
                    </p>
                </div>

            </div>

            <div class="week-days">

                ${days.map(day => `
                    <div class="week-day
                        ${day.completed ? "completed" : ""}">

                        <span>${day.label}</span>

                        <div class="week-day-dot"
                            style="
                                ${day.current
                                    ? "outline:1px solid var(--gold);outline-offset:3px;"
                                    : ""}
                            "
                            title="${day.date}">

                            ${day.completed
                                ? designIcon("check", 16)
                                : "·"}

                        </div>
                    </div>
                `).join("")}

            </div>

        </div>
    `;
}

// ==========================================
// TARJETAS DE RUTINAS
// ==========================================

function getRoutineDesign(routine, index) {

    if (routine.id === "upper") {

        return {
            label: "01 / TORSO",
            description:
                "Pecho, espalda, hombros y brazos",
            icon: "dumbbell"
        };
    }

    if (routine.id === "lower") {

        return {
            label: "02 / PIERNA",
            description:
                "Piernas, pantorrillas y abdomen",
            icon: "legs"
        };
    }

    return {
        label:
            String(index + 1).padStart(2, "0") +
            " / PERSONALIZADA",

        description:
            "Tu entrenamiento personalizado",

        icon: "dumbbell"
    };
}

function renderPremiumRoutine(routine, index) {

    const design = getRoutineDesign(
        routine,
        index
    );

    const totalSets = routine.exercises.reduce(
        (sum, item) => sum + item.sets,
        0
    );

    const ready = routine.exercises.filter(item => {

        const last = getLastExercise(
            routine.id,
            item.id
        );

        return last &&
            getRecommendation(last).color ===
                "var(--success)";
    });

    const lastWorkout = data.workouts
        .filter(
            workout => workout.routineId === routine.id
        )
        .slice()
        .sort((a, b) =>
            b.date.localeCompare(a.date) ||
            String(b.completedAt || "").localeCompare(
                String(a.completedAt || "")
            )
        )[0];

    return `
        <article class="routine-card">

            <div style="
                position:absolute;
                right:18px;
                top:22px;
                color:var(--gold);
                opacity:.12;
                transform:rotate(-12deg);
                pointer-events:none
            ">
                ${designIcon(design.icon, 110)}
            </div>

            <div class="routine-content">

                <div class="routine-label">
                    ${design.label}
                </div>

                <div class="routine-name">
                    ${escapeHTML(routine.name)}
                </div>

                <p class="routine-meta">
                    ${routine.exercises.length} ejercicios
                    · ${totalSets} series previstas
                </p>

                <p class="routine-description">
                    ${design.description}
                </p>

                ${lastWorkout ? `
                    <div style="
                        display:flex;
                        align-items:center;
                        gap:6px;
                        margin-top:14px;
                        color:var(--muted);
                        font-size:11px
                    ">
                        ${designIcon("calendar", 15)}

                        Última sesión:
                        ${formatShortDate(lastWorkout.date)}
                    </div>
                ` : `
                    <p style="
                        margin-top:14px;
                        font-size:11px
                    ">
                        Primera sesión pendiente
                    </p>
                `}

                ${ready.length ? `
                    <div style="
                        display:inline-flex;
                        align-items:center;
                        gap:7px;
                        margin-top:12px;
                        padding:8px 10px;
                        background:rgba(52,211,153,.08);
                        color:var(--success);
                        border-radius:9px;
                        font-size:11px;
                        font-weight:750
                    ">
                        ${designIcon("trend", 15)}

                        ${ready.length}
                        ${ready.length === 1
                            ? "ejercicio listo"
                            : "ejercicios listos"}
                        para progresar
                    </div>
                ` : ""}

            </div>

            <div class="routine-actions">

                <button class="btn-primary"
                    data-premium-start="${
                        escapeHTML(routine.id)
                    }">

                    <span style="
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        gap:8px
                    ">
                        ${designIcon("play", 17)}

                        INICIAR ${
                            escapeHTML(routine.name)
                        }
                    </span>

                </button>

                <button class="btn-secondary"
                    data-premium-edit="${
                        escapeHTML(routine.id)
                    }"
                    aria-label="Editar ${
                        escapeHTML(routine.name)
                    }">

                    ${designIcon("settings", 20)}

                </button>

            </div>

            <details style="
                border-top:1px solid var(--border);
                padding:14px 20px;
                font-size:12px
            ">

                <summary style="
                    color:var(--muted);
                    cursor:pointer
                ">
                    Ver ejercicios de la rutina
                </summary>

                <div style="padding-top:10px">

                    ${routine.exercises.map(item => {

                        const last = getLastExercise(
                            routine.id,
                            item.id
                        );

                        const recommendation =
                            getRecommendation(last);

                        return `
                            <div style="
                                padding:10px 0;
                                border-bottom:1px solid
                                    var(--border)
                            ">

                                <strong>
                                    ${escapeHTML(item.name)}
                                </strong>

                                <p style="font-size:11px">
                                    ${item.sets} ×
                                    ${item.minReps}–${item.maxReps}
                                    ${item.optional
                                        ? " · Opcional"
                                        : ""}
                                </p>

                                ${last ? `
                                    <p style="
                                        font-size:11px;
                                        margin-top:4px
                                    ">
                                        Última sesión:
                                        ${last.sets.map(set =>
                                            `${set.weight} kg × ${set.reps}`
                                        ).join(" / ")}
                                    </p>

                                    <p style="
                                        color:${recommendation.color};
                                        font-size:10px;
                                        margin-top:4px
                                    ">
                                        ${recommendation.text}
                                    </p>
                                ` : ""}

                            </div>
                        `;
                    }).join("")}

                </div>

            </details>

        </article>
    `;
}

// ==========================================
// NUEVA PANTALLA PRINCIPAL
// ==========================================

function renderPremiumDashboard() {

    $("entrenar").innerHTML = `

        <div class="training-hero">

            <div class="eyebrow">
                TRAINING CLUB / 01
            </div>

            <h2>Ready to lift.</h2>

            <p>
                Tu próximo récord empieza hoy.
            </p>

        </div>

        ${renderDesignWeeklySummary()}

        <div style="
            display:flex;
            justify-content:space-between;
            align-items:center;
            margin:8px 4px 16px
        ">

            <h3 style="
                margin:0;
                font-size:21px
            ">
                Mis rutinas
            </h3>

            <span style="
                color:var(--muted);
                font-size:12px
            ">
                ${data.routines.length} rutinas
            </span>

        </div>

        ${data.routines.map(
            renderPremiumRoutine
        ).join("")}

        <button class="btn-secondary"
            id="premium-new-routine"
            style="
                width:100%;
                min-height:52px;
                border-style:dashed;
                background:transparent;
                color:var(--muted)
            ">

            <span style="
                display:flex;
                align-items:center;
                justify-content:center;
                gap:8px
            ">
                ${designIcon("plus", 18)}
                Crear nueva rutina
            </span>

        </button>

        <p style="
            text-align:center;
            font-size:10px;
            letter-spacing:2px;
            margin:30px 0 10px;
            opacity:.6
        ">
            DISCIPLINE OVER MOTIVATION
        </p>

    `;

    $("entrenar")
        .querySelectorAll("[data-premium-start]")
        .forEach(button => {

            button.onclick = () => {

                startWorkout(
                    button.dataset.premiumStart
                );

                window.scrollTo(0, 0);
            };
        });

    $("entrenar")
        .querySelectorAll("[data-premium-edit]")
        .forEach(button => {

            button.onclick = () => {

                renderRoutineEditor(
                    button.dataset.premiumEdit
                );

                window.scrollTo(0, 0);
            };
        });

    $("premium-new-routine").onclick = () => {

        const name = prompt(
            "Nombre de la nueva rutina:"
        );

        if (!name || !name.trim()) return;

        const id = uid();

        if (updateData(() => {

            data.routines.push({
                id,
                name: name.trim().slice(0, 60),
                exercises: []
            });

        })) {

            renderRoutineEditor(id);
            window.scrollTo(0, 0);
        }
    };
}

// ==========================================
// INTEGRACION CON EL ENTRENAMIENTO
// ==========================================

const designOriginalRenderWorkout = renderWorkout;

renderWorkout = function () {

    if (data.activeWorkout) {

        designOriginalRenderWorkout();

        return;
    }

    renderPremiumDashboard();

    updateRestTimerVisibility();
};

// ==========================================
// PROGRESO DURANTE LA SESION
// ==========================================

function updateSessionProgressBar() {

    const workout = data.activeWorkout;

    if (!workout) return;

    const exercises = workout.exercises.filter(
        item => !item.skipped
    );

    const total = exercises.reduce(
        (sum, item) => sum + item.sets.length,
        0
    );

    const completed = exercises.reduce(
        (sum, item) =>
            sum + item.sets.filter(
                set => set.done
            ).length,
        0
    );

    const percentage = total
        ? completed / total * 100
        : 0;

    const fill = $("session-progress-fill");
    const label = $("session-progress-label");

    if (fill) {

        fill.style.width = percentage + "%";

        fill.style.background =
            percentage === 100
                ? "var(--success)"
                : "var(--gold)";
    }

    if (label) {

        label.textContent =
            `${completed} / ${total} series`;
    }
}

function renderSessionProgressBar() {

    const status = $("workout-status");

    if (!status || !data.activeWorkout) return;

    $("premium-session-progress")?.remove();

    const progress = document.createElement("div");

    progress.id = "premium-session-progress";

    progress.style.marginTop = "14px";

    progress.innerHTML = `

        <div style="
            display:flex;
            justify-content:space-between;
            gap:10px;
            margin-bottom:8px
        ">

            <p style="font-size:11px">
                Progreso de sesión
            </p>

            <strong
                id="session-progress-label"
                style="
                    color:var(--gold);
                    font-size:11px
                ">
            </strong>

        </div>

        <div class="progress-bar">

            <div
                id="session-progress-fill"
                class="progress-fill"
                style="width:0%">
            </div>

        </div>
    `;

    status.insertAdjacentElement(
        "afterend",
        progress
    );

    status.hidden = true;

    updateSessionProgressBar();
}

// ==========================================
// MOSTRAR CARGAS ANTERIORES
// ==========================================

function renderPreviousSetReferences() {

    const workout = data.activeWorkout;

    if (!workout) return;

    const cards = $("entrenar")
        .querySelectorAll(".card");

    workout.exercises.forEach((item, index) => {

        if (item.skipped) return;

        const card = cards[index + 1];

        if (!card) return;

        const last = getLastExercise(
            workout.routineId,
            item.id
        );

        const inputs = card.querySelectorAll(
            'input[data-field="weight"]'
        );

        inputs.forEach((input, setIndex) => {

            if (
                input.parentElement.classList.contains(
                    "premium-weight-field"
                )
            ) return;

            const wrapper = document.createElement("div");

            wrapper.className = "premium-weight-field";

            wrapper.style.minWidth = "0";

            input.parentNode.insertBefore(
                wrapper,
                input
            );

            wrapper.appendChild(input);

            const previous = last?.sets[setIndex];

            if (!previous) return;

            if (
                item.type === "pullup" &&
                item.mode !== last.mode
            ) return;

            const reference =
                document.createElement("div");

            reference.style.cssText = `
                color:var(--muted);
                font-size:9px;
                text-align:center;
                margin-top:4px;
                white-space:nowrap;
                overflow:hidden;
                text-overflow:ellipsis;
            `;

            reference.textContent =
                `Ant: ${previous.weight} × ${previous.reps}`;

            wrapper.appendChild(reference);
        });
    });
}

// ==========================================
// REDISEÑO DE SESION ACTIVA
// ==========================================

const designOriginalRenderActiveWorkout =
    renderActiveWorkout;

renderActiveWorkout = function () {

    designOriginalRenderActiveWorkout();

    renderSessionProgressBar();

    renderPreviousSetReferences();
};

document.addEventListener("input", event => {

    if (
        event.target.matches(
            "#entrenar input[data-field]"
        )
    ) {

        updateSessionProgressBar();
    }
});

// ==========================================
// ACTUALIZAR DASHBOARD AL NAVEGAR
// ==========================================

const designOriginalShowPage = showPage;

showPage = function (pageId) {

    if (pageId === "entrenar") {

        const editing = Boolean(
            $("add-exercise-form")
        );

        if (!editing && !data.activeWorkout) {

            renderPremiumDashboard();
        }
    }

    designOriginalShowPage(pageId);
};
