
"use strict";

// ==========================================
// CHATO FITNESS 2.0
// MAPA CORPORAL Y NIVELES MUSCULARES
// ==========================================

const MUSCLE_GROUPS = [
    { id: "chest", name: "Pecho" },
    { id: "back", name: "Espalda" },
    { id: "shoulders", name: "Hombros" },
    { id: "biceps", name: "Bíceps" },
    { id: "triceps", name: "Tríceps" },
    { id: "quads", name: "Cuádriceps" },
    { id: "hamstrings", name: "Femorales" },
    { id: "glutes", name: "Glúteos" },
    { id: "abductors", name: "Abductores" },
    { id: "calves", name: "Pantorrillas" },
    { id: "abs", name: "Abdomen" }
];

const DEFAULT_MUSCLE_MAP = {
    incline: ["chest"],
    military: ["shoulders"],
    peckdeck: ["chest"],
    pullups: ["back"],
    lateral: ["shoulders"],
    row: ["back"],
    skull: ["triceps"],
    preacher: ["biceps"],
    triceps: ["triceps"],
    calves: ["calves"],
    squat: ["quads", "glutes"],
    rdl: ["hamstrings", "glutes"],
    abductors: ["abductors"],
    hamstrings: ["hamstrings"],
    quads: ["quads"],
    abs: ["abs"]
};

let bodyView = "front";
let selectedMuscle = "chest";

// ==========================================
// ASIGNACION MUSCULAR
// ==========================================

function getExerciseMuscles(item) {

    if (Array.isArray(item.muscles)) {

        return item.muscles.filter(id =>
            MUSCLE_GROUPS.some(group => group.id === id)
        );
    }

    return DEFAULT_MUSCLE_MAP[item.id] || [];
}

function getBodyExerciseCatalog() {

    const catalog = new Map();

    data.workouts.forEach(workout => {
        workout.exercises.forEach(item => {
            catalog.set(item.id, item);
        });
    });

    data.routines.forEach(routine => {
        routine.exercises.forEach(item => {
            catalog.set(item.id, item);
        });
    });

    return [...catalog.values()];
}

// ==========================================
// CALCULAR NIVELES MUSCULARES
// ==========================================

function getMuscleLevels() {

    const catalog = getBodyExerciseCatalog();

    const rankMap = new Map(
        FitnessRanks.getAllRanks(data.workouts)
            .map(item => [item.exerciseId, item])
    );

    return MUSCLE_GROUPS.map(group => {

        const exercises = catalog.filter(item =>
            getExerciseMuscles(item).includes(group.id)
        );

        const results = exercises.map(item => ({
            exercise: item,
            result: rankMap.get(item.id) || null
        }));

        const registered = results.filter(
            item => item.result?.bestRank.index >= 0
        );

        if (!registered.length) {

            return {
                ...group,
                index: -1,
                rank: "Sin clasificar",
                color: "#62626D",
                progress: 0,
                exercises: results,
                registered: 0,
                total: exercises.length
            };
        }

        const average = registered.reduce(
            (sum, item) => {

                const rank = item.result.bestRank;

                const value = rank.index === 5
                    ? 5
                    : rank.index + rank.progress / 100;

                return sum + value;
            },
            0
        ) / registered.length;

        const index = Math.min(
            5,
            Math.floor(average)
        );

        const tier = FitnessRanks.TIERS[index];

        return {
            ...group,
            index,
            rank: tier.name,
            color: tier.color,
            progress: index === 5
                ? 100
                : (average - index) * 100,
            exercises: results,
            registered: registered.length,
            total: exercises.length
        };
    });
}

// ==========================================
// REGIONES DEL MAPA CORPORAL
// ==========================================

const BODY_FRONT_REGIONS = [
    {
        id: "shoulders",
        path: `
            M75 65 Q49 63 44 95
            L67 106 L82 81 Z
            M125 65 Q151 63 156 95
            L133 106 L118 81 Z
        `
    },
    {
        id: "chest",
        path: `
            M82 70 L97 79 L97 114
            Q78 120 67 103 Z
            M118 70 L103 79 L103 114
            Q122 120 133 103 Z
        `
    },
    {
        id: "biceps",
        path: `
            M43 100 L65 110 L55 151
            L36 145 Z
            M157 100 L135 110 L145 151
            L164 145 Z
        `
    },
    {
        id: "abs",
        path: `
            M80 120 L120 120 L125 176
            L100 188 L75 176 Z
        `
    },
    {
        id: "abductors",
        path: `
            M72 173 L88 186 L72 226
            L61 214 Z
            M128 173 L112 186 L128 226
            L139 214 Z
        `
    },
    {
        id: "quads",
        path: `
            M88 190 L98 196 L94 264
            L69 263 L72 227 Z
            M112 190 L102 196 L106 264
            L131 263 L128 227 Z
        `
    },
    {
        id: "calves",
        path: `
            M70 278 L94 278 L88 326
            L76 334 Z
            M106 278 L130 278 L124 334
            L112 326 Z
        `
    }
];

const BODY_BACK_REGIONS = [
    {
        id: "shoulders",
        path: `
            M75 65 Q49 63 44 95
            L67 106 L82 81 Z
            M125 65 Q151 63 156 95
            L133 106 L118 81 Z
        `
    },
    {
        id: "back",
        path: `
            M80 67 L100 76 L120 67
            L134 108 L119 153 L100 174
            L81 153 L66 108 Z
        `
    },
    {
        id: "triceps",
        path: `
            M43 100 L65 110 L55 151
            L36 145 Z
            M157 100 L135 110 L145 151
            L164 145 Z
        `
    },
    {
        id: "glutes",
        path: `
            M77 163 L98 174 L98 207
            Q76 214 67 195 Z
            M123 163 L102 174 L102 207
            Q124 214 133 195 Z
        `
    },
    {
        id: "hamstrings",
        path: `
            M72 212 L97 215 L94 265
            L69 263 Z
            M128 212 L103 215 L106 265
            L131 263 Z
        `
    },
    {
        id: "calves",
        path: `
            M70 278 Q91 266 94 286
            L88 326 L76 334 Z
            M130 278 Q109 266 106 286
            L112 326 L124 334 Z
        `
    }
];

// ==========================================
// DIBUJAR MAPA SVG
// ==========================================

function renderBodyFigure(levels) {

    const regions = bodyView === "front"
        ? BODY_FRONT_REGIONS
        : BODY_BACK_REGIONS;

    return `
        <svg
            class="body-figure"
            viewBox="0 0 200 365"
            role="group"
            aria-label="Mapa muscular interactivo"
        >

            <ellipse
                cx="100" cy="30"
                rx="22" ry="27"
                fill="#34343C"
                stroke="#52525B"
            />

            <path
                d="
                    M88 52 L88 64 L65 69
                    Q40 73 34 108
                    L22 185 L31 208 L44 198
                    L61 150 L64 188 L60 235
                    L68 275 L68 333 L58 352
                    L87 352 L98 285 L100 220
                    L102 285 L113 352 L142 352
                    L132 333 L132 275 L140 235
                    L136 188 L139 150 L156 198
                    L169 208 L178 185 L166 108
                    Q160 73 135 69
                    L112 64 L112 52 Z
                "
                fill="#25252B"
                stroke="#52525B"
                stroke-width="1.5"
            />

            ${regions.map(region => {

                const muscle = levels.find(
                    item => item.id === region.id
                );

                const active =
                    selectedMuscle === region.id;

                return `
                    <path
                        class="muscle-region"
                        data-muscle="${region.id}"
                        d="${region.path}"
                        fill="${muscle.color}"
                        fill-opacity="${active ? 1 : .55}"
                        stroke="${muscle.color}"
                        stroke-width="${active ? 2.5 : 1}"
                        stroke-linejoin="round"
                        tabindex="0"
                        role="button"
                        aria-pressed="${active}"
                        aria-label="${muscle.name}: ${muscle.rank}"
                    >
                        <title>
                            ${muscle.name}: ${muscle.rank}
                        </title>
                    </path>
                `;

            }).join("")}

            <path
                d="M100 77 V172"
                stroke="#09090B"
                stroke-width="2"
                pointer-events="none"
            />

            ${bodyView === "front" ? `
                <path
                    d="
                        M81 134 H119
                        M80 149 H120
                        M77 164 H123
                    "
                    stroke="#09090B"
                    stroke-width="2"
                    pointer-events="none"
                />
            ` : ""}

        </svg>
    `;
}

// ==========================================
// DETALLE DEL MUSCULO
// ==========================================

function renderMuscleDetail(muscle) {

    if (!muscle) return "";

    return `
        <div class="card">

            <p class="card-title">
                GRUPO MUSCULAR SELECCIONADO
            </p>

            <div style="
                display:flex;
                align-items:center;
                gap:16px;
                margin-bottom:20px
            ">

                ${rankShield(muscle.color, 76)}

                <div style="flex:1">

                    <h2 style="margin:0">
                        ${muscle.name}
                    </h2>

                    <strong style="
                        color:${muscle.color};
                        font-size:20px
                    ">
                        ${muscle.rank.toUpperCase()}
                    </strong>

                    <p style="font-size:12px">
                        ${muscle.index >= 0
                            ? `Nivel ${muscle.index + 1} de 6`
                            : "Pendiente de clasificación"}
                    </p>

                </div>

            </div>

            <div style="
                display:grid;
                grid-template-columns:repeat(6,1fr);
                gap:5px;
                margin-bottom:12px
            ">

                ${FitnessRanks.TIERS.map((tier, index) => `
                    <div style="
                        height:6px;
                        border-radius:10px;
                        background:${
                            index <= muscle.index
                                ? tier.color
                                : "#303037"
                        }
                    "></div>
                `).join("")}

            </div>

            <p style="
                font-size:12px;
                margin-bottom:20px
            ">
                ${muscle.registered} de
                ${muscle.total} ejercicios clasificados
            </p>

            <h3>Ejercicios asociados</h3>

            ${muscle.exercises.length
                ? muscle.exercises.map(entry => {

                    const rank =
                        entry.result?.bestRank;

                    return `
                        <div style="
                            padding:14px 0;
                            border-bottom:1px solid
                                var(--border)
                        ">

                            <div style="
                                display:flex;
                                justify-content:space-between;
                                align-items:center;
                                gap:12px
                            ">

                                <strong style="font-size:13px">
                                    ${escapeHTML(
                                        entry.exercise.name
                                    )}
                                </strong>

                                <span style="
                                    color:${rank?.color || "#62626D"};
                                    font-size:11px;
                                    font-weight:800
                                ">
                                    ${rank?.name || "Sin clasificar"}
                                </span>

                            </div>

                            ${rank ? `
                                <p style="
                                    font-size:12px;
                                    margin-top:5px
                                ">
                                    ${rank.best.weight} kg ×
                                    ${rank.best.reps} reps
                                    · ${escapeHTML(
                                        weightLabel(
                                            entry.exercise.type,
                                            rank.best.mode
                                        )
                                    )}
                                </p>
                            ` : `
                                <p style="font-size:12px">
                                    Pendiente de clasificación
                                </p>
                            `}

                            ${rank ? `
                                <button
                                    class="btn-secondary"
                                    data-muscle-progress="${
                                        escapeHTML(
                                            entry.exercise.id
                                        )
                                    }"
                                    style="
                                        margin-top:10px;
                                        font-size:11px
                                    "
                                >
                                    Ver progreso
                                </button>
                            ` : ""}

                        </div>
                    `;

                }).join("")
                : `
                    <p style="font-size:13px">
                        No hay ejercicios asociados.
                    </p>
                `}

        </div>
    `;
}

// ==========================================
// PANTALLA PRINCIPAL DEL CUERPO
// ==========================================

function renderBodyPage() {

    const container = $("cuerpo");

    if (!container) return;

    const levels = getMuscleLevels();

    const selected = levels.find(
        item => item.id === selectedMuscle
    );

    const classified = levels.filter(
        item => item.index >= 0
    );

    const sorted = classified.slice().sort(
        (a, b) =>
            b.index - a.index ||
            b.progress - a.progress
    );

    const strongest = sorted[0];
    const lowest = sorted.at(-1);

    container.innerHTML = `

        <div class="training-hero">

            <div class="eyebrow">
                STRENGTH MAP / 02
            </div>

            <h2>Mi cuerpo</h2>

            <p>
                Descubre el nivel de cada grupo muscular.
            </p>

        </div>

        <div class="body-map-card">

            <div class="body-map-switch">

                <button
                    data-body-view="front"
                    aria-pressed="${bodyView === "front"}"
                    class="${bodyView === "front"
                        ? "active" : ""}"
                >
                    Frontal
                </button>

                <button
                    data-body-view="back"
                    aria-pressed="${bodyView === "back"}"
                    class="${bodyView === "back"
                        ? "active" : ""}"
                >
                    Posterior
                </button>

            </div>

            ${renderBodyFigure(levels)}

            <p style="
                text-align:center;
                font-size:11px;
                margin-bottom:20px
            ">
                Pulsa un músculo para consultar su nivel.
            </p>

            <div style="
                display:flex;
                justify-content:center;
                flex-wrap:wrap;
                gap:10px;
                margin-bottom:16px
            ">

                ${FitnessRanks.TIERS.map(tier => `
                    <span style="
                        color:${tier.color};
                        font-size:10px
                    ">
                        ● ${tier.name}
                    </span>
                `).join("")}

            </div>

            ${levels.map(muscle => `
                <button
                    class="muscle-row"
                    data-muscle="${muscle.id}"
                    aria-pressed="${
                        selectedMuscle === muscle.id
                    }"
                    style="
                        display:block;
                        width:100%;
                        text-align:left;
                        color:var(--text);
                        background:${
                            selectedMuscle === muscle.id
                                ? "rgba(255,255,255,.035)"
                                : "transparent"
                        };
                        padding:12px 8px
                    "
                >

                    <div class="muscle-row-heading">

                        <span class="muscle-name">
                            ${muscle.name}
                        </span>

                        <span class="muscle-rank"
                            style="color:${muscle.color}">
                            ${muscle.rank}
                        </span>

                    </div>

                    <div class="progress-bar">

                        <div class="progress-fill"
                            style="
                                background:${muscle.color};
                                width:${
                                    muscle.index < 0
                                        ? 0
                                        : muscle.index === 5
                                            ? 100
                                            : (
                                                muscle.index +
                                                1 +
                                                muscle.progress / 100
                                            ) / 6 * 100
                                }%
                            ">
                        </div>

                    </div>

                </button>
            `).join("")}

        </div>

        <div style="
            display:grid;
            grid-template-columns:1fr 1fr;
            gap:12px
        ">

            <div class="card">

                <p class="card-title">
                    Mayor rango
                </p>

                <strong style="
                    color:${strongest?.color || "#92929F"}
                ">
                    ${strongest?.name || "Sin datos"}
                </strong>

                <p style="font-size:12px">
                    ${strongest?.rank || "Pendiente"}
                </p>

            </div>

            <div class="card">

                <p class="card-title">
                    Menor rango clasificado
                </p>

                <strong style="
                    color:${lowest?.color || "#92929F"}
                ">
                    ${lowest?.name || "Sin datos"}
                </strong>

                <p style="font-size:12px">
                    ${lowest?.rank || "Pendiente"}
                </p>

            </div>

        </div>

        <div id="muscle-detail">
            ${renderMuscleDetail(selected)}
        </div>

        <div class="card">

            <p style="font-size:11px">
                Los niveles representan el rendimiento
                registrado dentro del videojuego.
                No miden masa muscular, composición corporal
                ni desarrollo anatómico real.
                Los rangos de fuerza relativa y progreso
                personal utilizan referencias diferentes.
            </p>

        </div>
    `;

    container.querySelectorAll("[data-body-view]")
        .forEach(button => {

            button.onclick = () => {

                bodyView = button.dataset.bodyView;

                renderBodyPage();
            };
        });

    container.querySelectorAll("[data-muscle]")
        .forEach(element => {

            function selectMuscle() {

                selectedMuscle =
                    element.dataset.muscle;

                renderBodyPage();

                $("muscle-detail")?.scrollIntoView({
                    behavior: window.matchMedia(
                        "(prefers-reduced-motion: reduce)"
                    ).matches ? "auto" : "smooth",
                    block: "start"
                });
            }

            element.onclick = selectMuscle;

            if (element.tagName.toLowerCase() === "path") {

                element.onkeydown = event => {

                    if (
                        event.key === "Enter" ||
                        event.key === " "
                    ) {
                        event.preventDefault();
                        selectMuscle();
                    }
                };
            }
        });

    container.querySelectorAll("[data-muscle-progress]")
        .forEach(button => {

            button.onclick = () => {

                selectedProgressExercise =
                    button.dataset.muscleProgress;

                showPage("progreso");
            };
        });
}

// ==========================================
// EDITOR DE GRUPOS MUSCULARES
// ==========================================

function muscleSelectorHTML(selected = []) {

    return `
        <div style="
            background:var(--background);
            border:1px solid var(--border);
            border-radius:12px;
            padding:14px;
            margin:14px 0
        ">

            <p style="
                font-size:12px;
                margin-bottom:12px;
                font-weight:700
            ">
                Grupos musculares principales
            </p>

            <div style="
                display:grid;
                grid-template-columns:1fr 1fr;
                gap:8px
            ">

                ${MUSCLE_GROUPS.map(group => `
                    <label style="
                        display:flex;
                        align-items:center;
                        gap:7px;
                        margin:0;
                        font-size:12px
                    ">

                        <input
                            type="checkbox"
                            name="muscles"
                            value="${group.id}"
                            ${selected.includes(group.id)
                                ? "checked" : ""}
                            style="
                                width:18px;
                                min-height:18px;
                                margin:0;
                                flex-shrink:0
                            "
                        >

                        ${group.name}

                    </label>
                `).join("")}

            </div>

        </div>
    `;
}

const bodyOriginalRoutineEditor =
    renderRoutineEditor;

renderRoutineEditor = function (routineId) {

    bodyOriginalRoutineEditor(routineId);

    const routine = data.routines.find(
        item => item.id === routineId
    );

    if (!routine) return;

    $("entrenar").querySelectorAll("[data-config]")
        .forEach(form => {

            const index = Number(form.dataset.config);

            const item = routine.exercises[index];

            if (!item) return;

            form.querySelector('button[type="submit"], button')
                ?.insertAdjacentHTML(
                    "beforebegin",
                    muscleSelectorHTML(
                        getExerciseMuscles(item)
                    )
                );

            const originalSubmit = form.onsubmit;

            form.onsubmit = event => {

                event.preventDefault();

                const values = new FormData(form);

                const selected = values.getAll("muscles");

                const name = values.get("name").trim();

                const minReps =
                    Number(values.get("minReps"));

                const maxReps =
                    Number(values.get("maxReps"));

                const sets =
                    Number(values.get("sets"));

                if (
                    !name ||
                    !Number.isInteger(sets) ||
                    sets < 1 ||
                    sets > 20 ||
                    !Number.isInteger(minReps) ||
                    !Number.isInteger(maxReps) ||
                    minReps < 1 ||
                    maxReps > 100 ||
                    minReps > maxReps
                ) {

                    alert("Revisa los datos del ejercicio.");
                    return;
                }

                if (updateData(() => {

                    Object.assign(item, {
                        name,
                        sets,
                        minReps,
                        maxReps,
                        optional: values.has("optional"),
                        muscles: selected
                    });

                })) {

                    renderRoutineEditor(routineId);
                }
            };
        });

    const addForm = $("add-exercise-form");

    if (!addForm) return;

    addForm.querySelector("button")
        ?.insertAdjacentHTML(
            "beforebegin",
            muscleSelectorHTML()
        );

    addForm.onsubmit = event => {

        event.preventDefault();

        const values = new FormData(addForm);

        const name = values.get("name").trim();

        if (!name) return;

        const muscles = values.getAll("muscles");

        const newExercise = {
            ...exercise(
                uid(),
                name,
                values.get("type")
            ),
            muscles
        };

        if (updateData(() => {

            routine.exercises.push(newExercise);

        })) {

            renderRoutineEditor(routineId);
        }
    };
};

// ==========================================
// INTEGRACION CON LA NAVEGACION
// ==========================================

const bodyOriginalShowPage = showPage;

showPage = function (pageId) {

    if (pageId === "cuerpo") {

        renderBodyPage();
    }

    bodyOriginalShowPage(pageId);
};
