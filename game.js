
"use strict";

// ==========================================
// CHATO FITNESS — INTEGRACION GAMING
// ==========================================

function rankShield(color, size = 70) {
    return `
        <svg viewBox="0 0 100 110"
            width="${size}"
            aria-hidden="true">

            <path
                d="M50 4 L94 24 L87 72 L50 105 L13 72 L6 24 Z"
                fill="${color}"
                fill-opacity=".12"
                stroke="${color}"
                stroke-width="2.5"
            />

            <path
                d="M50 14 L82 30 L76 66 L50 90 L24 66 L18 30 Z"
                fill="${color}"
                fill-opacity=".18"
                stroke="${color}"
            />

            <path
                d="M50 28 L69 49 L50 71 L31 49 Z"
                fill="${color}"
            />
        </svg>
    `;
}

function rankProgress(rank) {
    return `
        <div class="progress-bar"
            style="margin-top:12px">
            <div class="progress-fill"
                style="
                    width:${Math.max(0, Math.min(100, rank.progress))}%;
                    background:${rank.color}
                ">
            </div>
        </div>

        <p style="font-size:12px;margin-top:7px">
            ${rank.index === 5
                ? "Rango máximo alcanzado"
                : `${Math.round(rank.progress)}% hacia el siguiente rango`}
        </p>
    `;
}

function getRankCollection() {
    return FitnessRanks.getAllRanks(data.workouts);
}

function getUnlockedAchievements() {
    return FitnessRanks.getAchievements(data.workouts);
}

// ==========================================
// PERFIL GAMIFICADO
// ==========================================

const originalRenderProfile = renderProfile;

renderProfile = function () {

    originalRenderProfile();

    const overall = FitnessRanks.getOverallRank(
        data.workouts
    );

    const achievements = getUnlockedAchievements();

    const cards = $("inicio").querySelectorAll(".card");

    if (cards[0]) {
        cards[0].innerHTML = `
            <div style="margin-bottom:12px">
                ${rankShield(overall.color, 100)}
            </div>

            <p class="card-title">RANGO GENERAL</p>

            <div class="stat-value"
                style="color:${overall.color}">
                ${overall.name.toUpperCase()}
            </div>

            ${overall.index >= 0
                ? rankProgress(overall)
                : `
                    <p style="font-size:13px;margin-top:10px">
                        Completa tu primer entrenamiento
                        para comenzar.
                    </p>
                `
            }

            <p style="font-size:11px;margin-top:12px">
                Clasificación interna del videojuego
            </p>
        `;
    }

    if (cards[2]) {
        cards[2].innerHTML = `
            <h3>Mis estadísticas</h3>

            <div style="
                display:grid;
                grid-template-columns:1fr 1fr;
                gap:16px
            ">
                <div>
                    <p class="card-title">Entrenamientos</p>
                    <div class="stat-value">
                        ${data.workouts.length}
                    </div>
                </div>

                <div>
                    <p class="card-title">Insignias</p>
                    <div class="stat-value">
                        ${achievements.length}
                    </div>
                </div>

                <div>
                    <p class="card-title">Ejercicios registrados</p>
                    <div class="stat-value">
                        ${getRankCollection().length}
                    </div>
                </div>

                <div>
                    <p class="card-title">Rangos Diamante</p>
                    <div class="stat-value"
                        style="color:#62BFFF">
                        ${getRankCollection().filter(
                            item => item.bestRank.index === 5
                        ).length}
                    </div>
                </div>
            </div>
        `;
    }
};

// ==========================================
// INSIGNIAS POR EJERCICIO
// ==========================================

function renderExerciseBadge(item) {

    const result = FitnessRanks.getExerciseRank(
        data.workouts,
        item.id
    );

    const rank = result?.bestRank;

    const color = rank?.color || "#858585";

    return `
        <div class="card">

            <div style="
                display:flex;
                align-items:center;
                gap:14px
            ">
                <div>
                    ${rankShield(color, 62)}
                </div>

                <div style="flex:1">
                    <h3 style="margin:0">
                        ${escapeHTML(item.name)}
                    </h3>

                    <div style="
                        color:${color};
                        font-weight:800;
                        font-size:18px;
                        margin-top:4px
                    ">
                        ${rank
                            ? rank.name.toUpperCase()
                            : "SIN CLASIFICAR"}
                    </div>

                    <p style="font-size:11px">
                        ${rank
                            ? escapeHTML(rank.system)
                            : "Pendiente de registro"}
                    </p>
                </div>
            </div>

            ${rank ? `
                <div style="margin-top:16px">
                    <p class="card-title">
                        Mejor marca clasificada
                    </p>

                    <strong>
                        ${rank.best.weight} kg ×
                        ${rank.best.reps} reps
                    </strong>

                    <p style="font-size:12px">
                        ${weightLabel(item.type, rank.best.mode)}
                    </p>

                    ${rank.improvement !== null ? `
                        <p style="
                            color:var(--success);
                            margin-top:8px;
                            font-size:13px
                        ">
                            +${Math.max(
                                0,
                                rank.improvement
                            ).toFixed(1)}% de progreso personal
                        </p>
                    ` : ""}

                    ${rankProgress(rank)}

                    ${rank.next ? `
                        <p style="margin-top:10px;font-size:12px">
                            Siguiente rango:
                            <strong>${rank.next}</strong>
                        </p>
                    ` : ""}
                </div>
            ` : `
                <p style="font-size:13px;margin-top:12px">
                    Registra tu primera sesión para
                    desbloquear insignias.
                </p>
            `}

            <div style="
                display:grid;
                grid-template-columns:repeat(6,1fr);
                gap:4px;
                margin-top:20px;
                text-align:center
            ">
                ${FitnessRanks.TIERS.map((tier, index) => {

                    const unlocked =
                        rank && rank.index >= index;

                    return `
                        <div
                            title="${tier.name}"
                            style="
                                opacity:${unlocked ? 1 : 0.25}
                            ">
                            ${rankShield(
                                unlocked ? tier.color : "#858585",
                                32
                            )}

                            <div style="
                                font-size:9px;
                                color:${unlocked
                                    ? tier.color
                                    : "var(--muted)"}
                            ">
                                ${tier.name}
                            </div>
                        </div>
                    `;
                }).join("")}
            </div>

        </div>
    `;
}

renderAchievements = function () {

    const achievements = getUnlockedAchievements();

    const allExercises = new Map();

    data.routines.forEach(routine => {
        routine.exercises.forEach(item => {
            allExercises.set(item.id, item);
        });
    });

    data.workouts.forEach(workout => {
        workout.exercises.forEach(item => {
            if (!allExercises.has(item.id)) {
                allExercises.set(item.id, item);
            }
        });
    });

    const rendered = new Set();

    const routineSections = data.routines.map(routine => {

        const exercises = routine.exercises.filter(item => {

            if (rendered.has(item.id)) return false;

            rendered.add(item.id);
            return true;
        });

        if (!exercises.length) return "";

        return `
            <h3 style="
                color:var(--gold);
                margin:24px 0 14px
            ">
                ${escapeHTML(routine.name)}
            </h3>

            ${exercises.map(renderExerciseBadge).join("")}
        `;
    }).join("");

    const archived = [...allExercises.values()]
        .filter(item => !rendered.has(item.id));

    $("insignias").innerHTML = `
        <h2>Mis insignias</h2>

        <div class="card" style="text-align:center">

            ${rankShield("#D4AF37", 80)}

            <p class="card-title">COLECCION TOTAL</p>

            <div class="stat-value">
                ${achievements.length} /
                ${allExercises.size * 6}
            </div>

            <p style="font-size:13px;margin-top:8px">
                Insignias desbloqueadas
            </p>

            <div class="progress-bar"
                style="margin-top:16px">
                <div class="progress-fill"
                    style="width:${
                        allExercises.size
                            ? achievements.length /
                              (allExercises.size * 6) * 100
                            : 0
                    }%">
                </div>
            </div>
        </div>

        ${routineSections}

        ${archived.length ? `
            <h3>Ejercicios anteriores</h3>
            ${archived.map(renderExerciseBadge).join("")}
        ` : ""}

        <div class="card">
            <p style="font-size:12px">
                Los rangos son objetivos provisionales
                del videojuego. En máquinas se utiliza
                el progreso personal y en determinados
                ejercicios la fuerza relativa estimada.
            </p>
        </div>
    `;
};

// ==========================================
// RANGOS DURANTE EL ENTRENAMIENTO
// ==========================================

const originalRenderActiveWorkout =
    renderActiveWorkout;

renderActiveWorkout = function () {

    originalRenderActiveWorkout();

    const workout = data.activeWorkout;

    if (!workout) return;

    const cards = $("entrenar").querySelectorAll(".card");

    workout.exercises.forEach((item, index) => {

        const card = cards[index + 1];

        if (!card) return;

        const heading = card.querySelector("h3");

        if (!heading) return;

        const result = FitnessRanks.getExerciseRank(
            data.workouts,
            item.id
        );

        const rank = result?.bestRank;

        const label = document.createElement("div");

        label.style.marginBottom = "12px";

        label.innerHTML = rank ? `
            <span class="rank rank-${rank.css}"
                style="color:${rank.color}">
                🛡️ ${rank.name}
            </span>
        ` : `
            <span style="
                color:var(--muted);
                font-size:11px
            ">
                SIN CLASIFICAR
            </span>
        `;

        heading.insertAdjacentElement("afterend", label);
    });
};

// ==========================================
// CELEBRACION DE NUEVAS INSIGNIAS
// ==========================================

function showAchievementCelebration(achievements) {

    if (!achievements.length) return;

    document.getElementById("achievement-overlay")
        ?.remove();

    const overlay = document.createElement("div");

    overlay.id = "achievement-overlay";

    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute(
        "aria-labelledby",
        "achievement-title"
    );

    overlay.style.cssText = `
        position:fixed;
        inset:0;
        z-index:9999;
        background:rgba(0,0,0,.88);
        display:flex;
        align-items:center;
        justify-content:center;
        padding:20px;
        backdrop-filter:blur(10px);
    `;

    overlay.innerHTML = `
        <div style="
            width:100%;
            max-width:420px;
            max-height:85vh;
            overflow:auto;
            background:#161A23;
            border:1px solid #D4AF37;
            border-radius:24px;
            padding:24px;
            text-align:center;
            animation:fadeIn .3s ease;
        ">

            ${rankShield("#D4AF37", 100)}

            <h2 id="achievement-title"
                style="color:#D4AF37;margin:12px 0">
                ¡NUEVAS INSIGNIAS!
            </h2>

            <p style="margin-bottom:20px">
                Has desbloqueado ${achievements.length}
                nuevos logros.
            </p>

            ${achievements.map(item => `
                <div style="
                    display:flex;
                    align-items:center;
                    text-align:left;
                    gap:12px;
                    padding:12px 0;
                    border-bottom:1px solid #292F3B
                ">
                    ${rankShield(item.color, 45)}

                    <div>
                        <strong style="color:${item.color}">
                            ${escapeHTML(item.rank)}
                        </strong>

                        <p style="font-size:12px">
                            ${escapeHTML(item.exerciseName)}
                        </p>
                    </div>
                </div>
            `).join("")}

            <button class="btn-primary"
                id="close-achievement"
                style="margin-top:24px">
                ¡VAMOS POR MÁS!
            </button>
        </div>
    `;

    document.body.appendChild(overlay);

    const previousFocus = document.activeElement;
    const closeButton = $("close-achievement");

    function close() {
        document.removeEventListener("keydown", handleKey);
        overlay.remove();

        if (previousFocus?.isConnected) {
            previousFocus.focus();
        }
    }

    function handleKey(event) {
        if (event.key === "Escape") close();

        if (event.key === "Tab") {
            event.preventDefault();
            closeButton.focus();
        }
    }

    closeButton.onclick = close;

    document.addEventListener("keydown", handleKey);

    closeButton.focus();
}

// ==========================================
// DETECTAR NUEVOS LOGROS
// ==========================================

const originalFinishWorkout = finishWorkout;

finishWorkout = function () {

    const previous = new Set(
        getUnlockedAchievements().map(item => item.id)
    );

    const previousCount = data.workouts.length;

    originalFinishWorkout();

    if (data.workouts.length === previousCount) return;

    const current = getUnlockedAchievements();

    const newAchievements = current.filter(
        item => !previous.has(item.id)
    );

    renderProfile();
    renderAchievements();

    if (newAchievements.length) {
        showAchievementCelebration(newAchievements);
    }
};

// ==========================================
// ACTUALIZACION AL NAVEGAR
// ==========================================

const originalShowPage = showPage;

showPage = function (pageId) {

    if (pageId === "insignias") {
        renderAchievements();
    }

    originalShowPage(pageId);
};
