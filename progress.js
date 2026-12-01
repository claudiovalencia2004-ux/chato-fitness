
"use strict";

// ==========================================
// CHATO FITNESS — DASHBOARD DE PROGRESO
// ==========================================

let selectedProgressExercise = "";

function getWeekStart(dateString) {
    const date = new Date(dateString + "T12:00:00");
    const day = date.getDay();

    date.setDate(
        date.getDate() - ((day + 6) % 7)
    );

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
}

function formatShortDate(dateString) {
    return new Date(dateString + "T12:00:00")
        .toLocaleDateString("es", {
            day: "2-digit",
            month: "short"
        });
}

function getWeeklyStats() {
    const week = getWeekStart(today());

    const workouts = data.workouts.filter(
        workout => getWeekStart(workout.date) === week
    );

    const sets = workouts.reduce(
        (total, workout) =>
            total + workout.exercises.reduce(
                (sum, item) => sum + item.sets.length,
                0
            ),
        0
    );

    return {
        workouts: workouts.length,
        sets
    };
}

// ==========================================
// EJERCICIOS DISPONIBLES
// ==========================================

function getProgressExercises() {
    const exercises = new Map();

    data.routines.forEach(routine => {
        routine.exercises.forEach(item => {
            exercises.set(item.id, item);
        });
    });

    data.workouts.forEach(workout => {
        workout.exercises.forEach(item => {
            if (!exercises.has(item.id)) {
                exercises.set(item.id, item);
            }
        });
    });

    return [...exercises.values()];
}

// ==========================================
// HISTORIAL SEMANAL POR EJERCICIO
// ==========================================

function getWeeklyPerformance(exerciseId) {
    const weeks = new Map();

    data.workouts.forEach(workout => {

        const item = workout.exercises.find(
            exercise => exercise.id === exerciseId
        );

        if (!item) return;

        const performance =
            FitnessRanks.bestPerformance(
                item,
                workout.bodyWeight
            );

        if (!performance) return;

        const week = getWeekStart(workout.date);
        const existing = weeks.get(week);

        if (!existing || performance.rm > existing.rm) {
            weeks.set(week, {
                week,
                date: workout.date,
                ...performance
            });
        }
    });

    return [...weeks.values()].sort(
        (a, b) => a.week.localeCompare(b.week)
    );
}

// ==========================================
// EJERCICIOS LISTOS PARA PROGRESAR
// ==========================================

function getReadyExercises() {
    const ready = [];

    data.routines.forEach(routine => {
        routine.exercises.forEach(item => {

            const last = getLastExercise(
                routine.id,
                item.id
            );

            if (!last) return;

            const recommendation =
                getRecommendation(last);

            if (recommendation.color === "var(--success)") {
                ready.push({
                    name: item.name,
                    routine: routine.name,
                    recommendation: recommendation.text
                });
            }
        });
    });

    return ready;
}

// ==========================================
// GRAFICO SVG
// ==========================================

function createProgressChart(points) {

    if (!points.length) {
        return `
            <p style="padding:24px 0;text-align:center">
                Registra tu primera sesión para
                comenzar a visualizar tu progreso.
            </p>
        `;
    }

    const width = 340;
    const height = 200;

    const padding = {
        left: 44,
        right: 18,
        top: 20,
        bottom: 36
    };

    const plotWidth =
        width - padding.left - padding.right;

    const plotHeight =
        height - padding.top - padding.bottom;

    const values = points.map(point => point.rm);

    const min = Math.max(
        0,
        Math.min(...values) * 0.85
    );

    const max = Math.max(...values) * 1.10;

    const range = max - min || 1;

    const firstTime = Date.parse(
        points[0].week + "T12:00:00Z"
    );

    const lastTime = Date.parse(
        points.at(-1).week + "T12:00:00Z"
    );

    const timeRange = lastTime - firstTime;

    const coordinates = points.map(point => ({
        x: timeRange === 0
            ? padding.left + plotWidth / 2
            : padding.left +
              (
                  Date.parse(point.week + "T12:00:00Z")
                  - firstTime
              ) / timeRange * plotWidth,

        y: padding.top +
            (1 - (point.rm - min) / range)
            * plotHeight,

        ...point
    }));

    const line = coordinates.map(
        (point, index) =>
            `${index === 0 ? "M" : "L"}
             ${point.x} ${point.y}`
    ).join(" ");

    const bottom = padding.top + plotHeight;

    const area = `
        ${line}
        L ${coordinates.at(-1).x} ${bottom}
        L ${coordinates[0].x} ${bottom}
        Z
    `;

    const grid = Array.from(
        { length: 5 },
        (_, index) => {

            const y =
                padding.top + plotHeight / 4 * index;

            const value =
                max - range / 4 * index;

            return `
                <line
                    x1="${padding.left}"
                    y1="${y}"
                    x2="${width - padding.right}"
                    y2="${y}"
                    stroke="#292F3B"
                    stroke-dasharray="4 4"
                />

                <text
                    x="${padding.left - 8}"
                    y="${y + 4}"
                    fill="#94A3B8"
                    font-size="10"
                    text-anchor="end"
                >
                    ${value.toFixed(1)}
                </text>
            `;
        }
    ).join("");

    const labels = coordinates
        .filter((point, index) =>
            index === 0 ||
            index === coordinates.length - 1 ||
            (
                coordinates.length <= 5 &&
                index < coordinates.length - 1
            )
        )
        .map(point => `
            <text
                x="${point.x}"
                y="${height - 10}"
                fill="#94A3B8"
                font-size="9"
                text-anchor="middle"
            >
                ${formatShortDate(point.week)}
            </text>
        `).join("");

    return `
        <svg
            viewBox="0 0 ${width} ${height}"
            width="100%"
            role="img"
            aria-label="Evolución semanal de fuerza estimada"
        >
            ${grid}

            <path
                d="${area}"
                fill="#D4AF37"
                fill-opacity=".08"
            />

            <path
                d="${line}"
                fill="none"
                stroke="#D4AF37"
                stroke-width="2.5"
                stroke-linejoin="round"
                stroke-linecap="round"
            />

            ${coordinates.map(point => `
                <circle
                    cx="${point.x}"
                    cy="${point.y}"
                    r="4"
                    fill="#D4AF37"
                >
                    <title>
                        ${formatShortDate(point.week)}:
                        ${point.rm.toFixed(1)} kg
                    </title>
                </circle>
            `).join("")}

            ${labels}
        </svg>
    `;
}

// ==========================================
// DETALLE DE PROGRESO
// ==========================================

function renderExerciseProgress(exerciseId) {

    const container = $("exercise-progress-detail");

    if (!container) return;

    const points = getWeeklyPerformance(exerciseId);

    if (!points.length) {
        container.innerHTML = createProgressChart([]);
        return;
    }

    const first = points[0];
    const latest = points.at(-1);

    const best = Math.max(
        ...points.map(point => point.rm)
    );

    const change =
        (latest.rm / first.rm - 1) * 100;

    const result = FitnessRanks.getExerciseRank(
        data.workouts,
        exerciseId
    );

    const rank = result?.bestRank;

    const changeColor = change > 0
        ? "var(--success)"
        : change < 0
            ? "#EF4444"
            : "var(--muted)";

    container.innerHTML = `

        ${rank ? `
            <div style="margin:10px 0">
                <span class="rank rank-${rank.css}"
                    style="color:${rank.color}">
                    🛡️ ${rank.name}
                </span>
            </div>
        ` : ""}

        <p class="card-title">
            Fuerza estimada de la última semana
        </p>

        <div class="stat-value">
            ${latest.rm.toFixed(1)} kg
        </div>

        <p style="
            color:${changeColor};
            font-size:13px;
            margin-top:5px
        ">
            ${change > 0 ? "+" : ""}
            ${change.toFixed(1)}%
            desde la primera semana registrada
        </p>

        ${createProgressChart(points)}

        <p style="
            font-size:11px;
            text-align:center;
            margin-bottom:16px
        ">
            Mejor 1RM estimado por semana.
            Solo series de 1 a 12 repeticiones.
        </p>

        <div style="
            display:grid;
            grid-template-columns:1fr 1fr;
            gap:12px
        ">
            <div>
                <p class="card-title">
                    Récord estimado
                </p>
                <strong>${best.toFixed(1)} kg</strong>
            </div>

            <div>
                <p class="card-title">
                    Última marca semanal
                </p>
                <strong>
                    ${latest.weight} kg ×
                    ${latest.reps}
                </strong>
                <p style="font-size:11px">
                    ${latest.mode === "assisted"
                        ? "Asistencia"
                        : latest.mode === "weighted"
                            ? "Lastre"
                            : latest.mode === "bodyweight"
                                ? "Peso corporal"
                                : "Carga registrada"}
                </p>
            </div>
        </div>

        <h3 style="margin-top:24px">
            Comparación semanal
        </h3>

        ${points.slice().reverse().map(point => `
            <div style="
                display:flex;
                justify-content:space-between;
                gap:10px;
                padding:12px 0;
                border-bottom:1px solid var(--border)
            ">
                <div>
                    <strong style="font-size:13px">
                        Semana del
                        ${formatShortDate(point.week)}
                    </strong>

                    <p style="font-size:12px">
                        ${point.weight} kg ×
                        ${point.reps} reps
                        ${point.mode === "assisted"
                            ? " · Asistencia"
                            : point.mode === "weighted"
                                ? " · Lastre"
                                : point.mode === "bodyweight"
                                    ? " · Peso corporal"
                                    : ""}
                    </p>
                </div>

                <strong style="color:var(--gold)">
                    ${point.rm.toFixed(1)} kg
                </strong>
            </div>
        `).join("")}
    `;
}

// ==========================================
// DASHBOARD PRINCIPAL
// ==========================================

const originalRenderProgress = renderProgress;

renderProgress = function () {

    originalRenderProgress();

    const container = $("progreso");

    const originalHeading = container.querySelector("h2");

    const originalSummary = container.querySelector(".card");

    originalHeading?.remove();
    originalSummary?.remove();

    const stats = getWeeklyStats();
    const ready = getReadyExercises();
    const exercises = getProgressExercises();

    const achievements =
        FitnessRanks.getAchievements(data.workouts);

    if (!exercises.some(
        item => item.id === selectedProgressExercise
    )) {
        selectedProgressExercise =
            exercises.find(item =>
                getWeeklyPerformance(item.id).length > 0
            )?.id || exercises[0]?.id || "";
    }

    const dashboard = document.createElement("div");

    dashboard.innerHTML = `

        <h2>Mi progreso</h2>

        <p style="font-size:12px;margin-bottom:12px">
            SEMANA DEL
            ${formatShortDate(getWeekStart(today()))}
        </p>

        <div style="
            display:grid;
            grid-template-columns:1fr 1fr;
            gap:12px;
            margin-bottom:16px
        ">

            ${[
                ["Entrenamientos", stats.workouts],
                ["Series completadas", stats.sets],
                ["Listos para subir", ready.length],
                ["Insignias", achievements.length]
            ].map(([label, value]) => `
                <div class="card"
                    style="margin:0;padding:16px">

                    <p class="card-title">
                        ${label}
                    </p>

                    <div class="stat-value">
                        ${value}
                    </div>

                </div>
            `).join("")}

        </div>

        <div class="card">

            <h3>Evolución de fuerza</h3>

            <label for="progress-exercise">
                Selecciona un ejercicio
            </label>

            <select id="progress-exercise">

                ${exercises.map(item => `
                    <option
                        value="${escapeHTML(item.id)}"
                        ${item.id === selectedProgressExercise
                            ? "selected"
                            : ""}
                    >
                        ${escapeHTML(item.name)}
                    </option>
                `).join("")}

            </select>

            <div id="exercise-progress-detail"></div>

        </div>

        <div class="card">

            <h3 style="color:var(--success)">
                ↑ Listos para progresar
            </h3>

            ${ready.length
                ? ready.map(item => `
                    <div style="
                        padding:12px 0;
                        border-bottom:1px solid var(--border)
                    ">
                        <strong>
                            ${escapeHTML(item.name)}
                        </strong>

                        <p style="font-size:12px">
                            ${escapeHTML(item.routine)}
                        </p>

                        <p style="
                            font-size:12px;
                            color:var(--success)
                        ">
                            ${escapeHTML(item.recommendation)}
                        </p>
                    </div>
                `).join("")
                : `
                    <p style="font-size:13px">
                        Todavía no tienes ejercicios
                        preparados para subir la carga.
                    </p>
                `
            }

        </div>

    `;

    container.prepend(dashboard);

    $("progress-exercise").onchange = event => {

        selectedProgressExercise =
            event.target.value;

        renderExerciseProgress(
            selectedProgressExercise
        );
    };

    renderExerciseProgress(
        selectedProgressExercise
    );
};

// ==========================================
// ACTUALIZAR AL ENTRAR EN PROGRESO
// ==========================================

const progressOriginalShowPage = showPage;

showPage = function (pageId) {

    if (pageId === "progreso") {
        renderProgress();
    }

    progressOriginalShowPage(pageId);
};
