
"use strict";

const STORAGE_KEY = "chatoFitness_v1";

const exercise = (id, name, type = "machine", optional = false) => ({
    id,
    name,
    type,
    optional,
    sets: 3,
    minReps: 6,
    maxReps: 8
});

const DEFAULT_ROUTINES = [
    {
        id: "upper",
        name: "UPPER",
        exercises: [
            exercise("incline", "Press inclinado con mancuernas", "dumbbell"),
            exercise("military", "Press militar con mancuernas", "dumbbell"),
            exercise("peckdeck", "Peck deck"),
            exercise("pullups", "Dominadas", "pullup"),
            exercise("lateral", "Elevaciones laterales con mancuernas", "dumbbell"),
            exercise("row", "Remo en máquina"),
            exercise("skull", "Skull crusher con barra V", "barbell"),
            exercise("preacher", "Curl predicador con mancuerna", "dumbbell"),
            exercise("triceps", "Extensión vertical de tríceps")
        ]
    },
    {
        id: "lower",
        name: "LOWER",
        exercises: [
            exercise("calves", "Elevación de pantorrillas en Smith"),
            exercise("squat", "Sentadilla en Smith"),
            exercise("rdl", "Peso muerto rumano", "barbell"),
            exercise("abductors", "Abductores en máquina"),
            exercise("hamstrings", "Curl femoral sentado"),
            exercise("quads", "Extensión de cuádriceps"),
            exercise("abs", "Crunch con cuerda en polea", "machine", true)
        ]
    }
];

const RANKS = [
    { name: "Hierro", css: "iron" },
    { name: "Bronce", css: "bronze" },
    { name: "Plata", css: "silver" },
    { name: "Oro", css: "gold" },
    { name: "Platino", css: "platinum" },
    { name: "Diamante", css: "diamond" }
];

const DEFAULT_DATA = {
    profile: {
        name: "",
        weight: null,
        height: null
    },
    routines: DEFAULT_ROUTINES,
    workouts: [],
    achievements: [],
    activeWorkout: null
};

const clone = value => JSON.parse(JSON.stringify(value));

const $ = id => document.getElementById(id);

const uid = () => crypto.randomUUID();

function escapeHTML(value) {
    return String(value ?? "").replace(
        /[&<>"']/g,
        char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]
    );
}

// ==========================================
// ALMACENAMIENTO
// ==========================================

function loadData() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "null"
        );

        if (saved) {
            return {
                ...clone(DEFAULT_DATA),
                ...saved,
                profile: {
                    ...DEFAULT_DATA.profile,
                    ...saved.profile
                }
            };
        }
    } catch (error) {
        console.error(error);
        alert("No se pudieron leer los datos guardados.");
    }

    return clone(DEFAULT_DATA);
}

let data = loadData();

function saveData() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(data)
        );
        return true;
    } catch (error) {
        alert("No se pudieron guardar los datos. Revisa el almacenamiento.");
        return false;
    }
}

function updateData(change) {
    const previous = clone(data);
    change();

    if (!saveData()) {
        data = previous;
        return false;
    }

    return true;
}

function today() {
    const date = new Date();

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
}

// ==========================================
// NAVEGACION
// ==========================================

function showPage(pageId) {
    document.querySelectorAll("#app > section")
        .forEach(section => {
            section.hidden = section.id !== pageId;
        });

    document.querySelectorAll(".bottom-nav button")
        .forEach(button => {
            const active = button.dataset.page === pageId;

            button.classList.toggle("active", active);

            if (active) {
                button.setAttribute("aria-current", "page");
            } else {
                button.removeAttribute("aria-current");
            }
        });

    window.scrollTo(0, 0);
}

// ==========================================
// PERFIL
// ==========================================

function renderProfile() {
    $("inicio").innerHTML = `
        <h2>Mi perfil</h2>

        <div class="card" style="text-align:center">
            <div style="font-size:55px">🛡️</div>
            <p class="card-title">RANGO GENERAL</p>
            <div class="stat-value">SIN CLASIFICAR</div>
            <p style="font-size:13px;margin-top:10px">
                El sistema de rangos llegará en la próxima etapa.
            </p>
        </div>

        <div class="card">
            <h3>Mis datos</h3>

            <form id="profile-form">
                <label for="profile-name">Nombre o alias</label>
                <input id="profile-name" maxlength="40" required>

                <label for="profile-weight">Peso corporal (kg)</label>
                <input id="profile-weight" type="number"
                    min="25" max="350" step="0.1" required>

                <label for="profile-height">Altura (cm)</label>
                <input id="profile-height" type="number"
                    min="100" max="250" step="1" required>

                <button class="btn-primary" type="submit">
                    Guardar perfil
                </button>

                <p id="profile-message"
                    style="margin-top:10px" role="status"></p>
            </form>
        </div>

        <div class="card">
            <h3>Mis estadísticas</h3>
            <p>Entrenamientos completados</p>
            <div class="stat-value">${data.workouts.length}</div>
            <p style="margin-top:12px">Insignias desbloqueadas</p>
            <div class="stat-value">${data.achievements.length}</div>
        </div>

        <button class="btn-primary" id="start-workout">
            ${data.activeWorkout
                ? "CONTINUAR ENTRENAMIENTO"
                : "INICIAR ENTRENAMIENTO"}
        </button>
    `;

    $("profile-name").value = data.profile.name || "";
    $("profile-weight").value = data.profile.weight ?? "";
    $("profile-height").value = data.profile.height ?? "";

    $("profile-form").onsubmit = event => {
        event.preventDefault();

        const name = $("profile-name").value.trim();
        const weight = Number($("profile-weight").value);
        const height = Number($("profile-height").value);

        if (!name || weight < 25 || weight > 350 ||
            height < 100 || height > 250) {
            $("profile-message").textContent = "Revisa tus datos.";
            return;
        }

        if (updateData(() => {
            data.profile = { name, weight, height };
        })) {
            $("profile-message").style.color = "var(--success)";
            $("profile-message").textContent = "✓ Perfil guardado";
        }
    };

    $("start-workout").onclick = () => {
        renderWorkout();
        showPage("entrenar");
    };
}

// ==========================================
// HISTORIAL Y SOBRECARGA PROGRESIVA
// ==========================================

function getLastExercise(routineId, exerciseId) {
    const sessions = data.workouts
        .filter(workout => workout.routineId === routineId)
        .slice()
        .sort((a, b) =>
            b.date.localeCompare(a.date) ||
            String(b.completedAt || "").localeCompare(
                String(a.completedAt || "")
            )
        );

    for (const session of sessions) {
        const found = session.exercises.find(
            item => item.id === exerciseId
        );

        if (found && found.sets.length) {
            return found;
        }
    }

    return null;
}

function getRecommendation(item) {
    if (!item || !item.sets.length) {
        return {
            text: "Registra tu primer entrenamiento",
            color: "var(--muted)"
        };
    }

    const sets = item.sets;

    const sameWeight = sets.every(
        set => Number(set.weight) === Number(sets[0].weight)
    );

    const complete =
        sets.length >= (item.plannedSets || sets.length) &&
        sets.every(set => Number(set.reps) >= item.maxReps);

    if (sameWeight && complete) {
        let text = "↑ AUMENTAR PESO";

        if (item.type === "pullup") {
            if (item.mode === "assisted") {
                text = "↑ REDUCIR ASISTENCIA";
            } else if (item.mode === "bodyweight") {
                text = "↑ CONSIDERAR AÑADIR LASTRE";
            } else {
                text = "↑ AUMENTAR LASTRE";
            }
        }

        return { text, color: "var(--success)" };
    }

    if (!sameWeight) {
        return {
            text: "Revisar cargas antes de progresar",
            color: "var(--gold)"
        };
    }

    if (sets.some(set => Number(set.reps) < item.minReps)) {
        return {
            text: "Revisar carga y recuperación",
            color: "var(--gold)"
        };
    }

    return {
        text: "→ MANTENER PESO",
        color: "var(--muted)"
    };
}

function weightLabel(type, mode) {
    if (type === "dumbbell") return "kg por mancuerna";
    if (type === "barbell") return "kg totales";

    if (type === "pullup") {
        if (mode === "assisted") return "kg de asistencia";
        if (mode === "weighted") return "kg de lastre";
        return "Peso corporal";
    }

    return "kg registrados";
}

// ==========================================
// RUTINAS
// ==========================================

function renderWorkout() {
    if (data.activeWorkout) {
        renderActiveWorkout();
        return;
    }

    $("entrenar").innerHTML = `
        <h2>Mis rutinas</h2>

        ${data.routines.map(routine => `
            <div class="card">
                <div class="stat-value">
                    ${escapeHTML(routine.name)}
                </div>

                <p style="margin-bottom:15px">
                    ${routine.exercises.length} ejercicios
                </p>

                ${routine.exercises.map(item => {
                    const last = getLastExercise(
                        routine.id, item.id
                    );

                    const recommendation =
                        getRecommendation(last);

                    return `
                        <div style="
                            padding:12px 0;
                            border-bottom:1px solid var(--border)
                        ">
                            <strong>${escapeHTML(item.name)}</strong>
                            <p style="font-size:12px">
                                ${item.sets} ×
                                ${item.minReps}–${item.maxReps}
                                ${item.optional ? " · Opcional" : ""}
                            </p>

                            ${last ? `
                                <p style="font-size:12px">
                                    Última sesión:
                                    ${last.sets.map(set =>
                                        `${set.weight} kg × ${set.reps}`
                                    ).join(" / ")}
                                </p>
                                <p style="
                                    color:${recommendation.color};
                                    font-size:12px
                                ">
                                    ${recommendation.text}
                                </p>
                            ` : ""}
                        </div>
                    `;
                }).join("")}

                <button class="btn-primary"
                    style="margin-top:16px"
                    data-start="${escapeHTML(routine.id)}">
                    INICIAR ${escapeHTML(routine.name)}
                </button>

                <button class="btn-secondary"
                    style="width:100%;margin-top:10px"
                    data-edit="${escapeHTML(routine.id)}">
                    Editar rutina
                </button>
            </div>
        `).join("")}

        <button class="btn-secondary"
            style="width:100%" id="new-routine">
            + Crear nueva rutina
        </button>
    `;

    $("entrenar").querySelectorAll("[data-start]")
        .forEach(button => {
            button.onclick = () =>
                startWorkout(button.dataset.start);
        });

    $("entrenar").querySelectorAll("[data-edit]")
        .forEach(button => {
            button.onclick = () =>
                renderRoutineEditor(button.dataset.edit);
        });

    $("new-routine").onclick = () => {
        const name = prompt("Nombre de la nueva rutina:");

        if (!name || !name.trim()) return;

        const id = uid();

        if (updateData(() => {
            data.routines.push({
                id,
                name: name.trim(),
                exercises: []
            });
        })) {
            renderRoutineEditor(id);
        }
    };
}

// ==========================================
// EDITOR DE RUTINAS
// ==========================================

function renderRoutineEditor(routineId) {
    const routine = data.routines.find(
        item => item.id === routineId
    );

    if (!routine) return;

    $("entrenar").innerHTML = `
        <h2>Editar ${escapeHTML(routine.name)}</h2>

        ${routine.exercises.map((item, index) => `
            <div class="card">
                <h3>${index + 1}. ${escapeHTML(item.name)}</h3>

                <form data-config="${index}">
                    <label>Nombre del ejercicio</label>
                    <input name="name"
                        value="${escapeHTML(item.name)}"
                        maxlength="80" required>

                    <label>Series</label>
                    <input name="sets" type="number"
                        min="1" max="20" value="${item.sets}" required>

                    <label>Repeticiones mínimas</label>
                    <input name="minReps" type="number"
                        min="1" max="100"
                        value="${item.minReps}" required>

                    <label>Repeticiones máximas</label>
                    <input name="maxReps" type="number"
                        min="1" max="100"
                        value="${item.maxReps}" required>

                    <label>
                        <input type="checkbox" name="optional"
                            style="width:auto"
                            ${item.optional ? "checked" : ""}>
                        Ejercicio opcional
                    </label>

                    <button class="btn-primary">
                        Guardar cambios
                    </button>
                </form>

                <div style="
                    display:flex;
                    gap:8px;
                    margin-top:10px
                ">
                    <button class="btn-secondary"
                        data-up="${index}">↑</button>

                    <button class="btn-secondary"
                        data-down="${index}">↓</button>

                    <button class="btn-secondary"
                        data-remove="${index}">Eliminar</button>
                </div>
            </div>
        `).join("")}

        <div class="card">
            <h3>Añadir ejercicio personalizado</h3>

            <form id="add-exercise-form">
                <label>Nombre</label>
                <input name="name" maxlength="80" required>

                <label>Tipo de ejercicio</label>
                <select name="type">
                    <option value="machine">Máquina o polea</option>
                    <option value="dumbbell">Mancuernas</option>
                    <option value="barbell">Barra</option>
                    <option value="pullup">Dominadas</option>
                </select>

                <button class="btn-primary">
                    + Añadir ejercicio
                </button>
            </form>
        </div>

        <button class="btn-secondary"
            style="width:100%" id="back-routines">
            Volver a mis rutinas
        </button>
    `;

    $("entrenar").querySelectorAll("[data-config]")
        .forEach(form => {
            form.onsubmit = event => {
                event.preventDefault();

                const values = new FormData(form);
                const name = values.get("name").trim();
                const minReps = Number(values.get("minReps"));
                const maxReps = Number(values.get("maxReps"));
                const sets = Number(values.get("sets"));

                if (!name || minReps > maxReps) {
                    alert("Revisa el nombre y las repeticiones.");
                    return;
                }

                if (updateData(() => {
                    Object.assign(
                        routine.exercises[Number(form.dataset.config)],
                        {
                            name,
                            sets,
                            minReps,
                            maxReps,
                            optional: values.has("optional")
                        }
                    );
                })) {
                    renderRoutineEditor(routineId);
                }
            };
        });

    function move(index, direction) {
        const target = index + direction;

        if (target < 0 || target >= routine.exercises.length) return;

        updateData(() => {
            [
                routine.exercises[index],
                routine.exercises[target]
            ] = [
                routine.exercises[target],
                routine.exercises[index]
            ];
        });

        renderRoutineEditor(routineId);
    }

    $("entrenar").querySelectorAll("[data-up]")
        .forEach(button => {
            button.onclick = () =>
                move(Number(button.dataset.up), -1);
        });

    $("entrenar").querySelectorAll("[data-down]")
        .forEach(button => {
            button.onclick = () =>
                move(Number(button.dataset.down), 1);
        });

    $("entrenar").querySelectorAll("[data-remove]")
        .forEach(button => {
            button.onclick = () => {
                if (!confirm(
                    "¿Eliminar de la rutina? Su historial se conservará."
                )) return;

                updateData(() => {
                    routine.exercises.splice(
                        Number(button.dataset.remove), 1
                    );
                });

                renderRoutineEditor(routineId);
            };
        });

    $("add-exercise-form").onsubmit = event => {
        event.preventDefault();

        const values = new FormData(event.target);
        const name = values.get("name").trim();

        if (!name) return;

        if (updateData(() => {
            routine.exercises.push(
                exercise(uid(), name, values.get("type"))
            );
        })) {
            renderRoutineEditor(routineId);
        }
    };

    $("back-routines").onclick = renderWorkout;
}

// ==========================================
// INICIAR ENTRENAMIENTO
// ==========================================

function startWorkout(routineId) {
    if (data.activeWorkout) {
        renderActiveWorkout();
        return;
    }

    const routine = data.routines.find(
        item => item.id === routineId
    );

    if (!routine || !routine.exercises.length) {
        alert("Añade ejercicios a tu rutina primero.");
        return;
    }

    if (updateData(() => {
        data.activeWorkout = {
            id: uid(),
            routineId,
            routineName: routine.name,
            date: today(),
            bodyWeight: data.profile.weight,
            exercises: routine.exercises.map(item => {
                const last = getLastExercise(
                    routineId, item.id
                );

                const mode = last?.mode || "bodyweight";

                return {
                    ...item,
                    plannedSets: item.sets,
                    mode,
                    skipped: false,
                    sets: Array.from(
                        { length: item.sets },
                        (_, index) => ({
                            weight: last?.sets[index]?.weight
                                ?? last?.sets[0]?.weight
                                ?? (item.type === "pullup" &&
                                    mode === "bodyweight" ? 0 : ""),
                            reps: last?.sets[index]?.reps ?? "",
                            done: false
                        })
                    )
                };
            })
        };
    })) {
        renderActiveWorkout();
        renderProfile();
    }
}

// ==========================================
// ENTRENAMIENTO ACTIVO
// ==========================================

function renderActiveWorkout() {
    const workout = data.activeWorkout;

    if (!workout) {
        renderWorkout();
        return;
    }

    $("entrenar").innerHTML = `
        <h2>${escapeHTML(workout.routineName)} DAY</h2>

        <div class="card">
            <label>Fecha de entrenamiento</label>
            <input type="date" id="workout-date"
                max="${today()}"
                value="${escapeHTML(workout.date)}">

            <p id="workout-status"></p>
        </div>

        ${workout.exercises.map((item, index) => {
            const last = getLastExercise(
                workout.routineId, item.id
            );

            const recommendation = getRecommendation(last);

            return `
                <div class="card">
                    <h3>${escapeHTML(item.name)}</h3>

                    <p style="font-size:12px">
                        Objetivo: ${item.plannedSets} series
                        de ${item.minReps}–${item.maxReps} reps
                    </p>

                    ${last ? `
                        <p style="font-size:12px;margin-top:8px">
                            Última sesión:
                            ${last.sets.map(set =>
                                `${set.weight} kg × ${set.reps}`
                            ).join(" / ")}
                        </p>

                        <p style="
                            color:${recommendation.color};
                            margin:8px 0;
                            font-weight:700;
                            font-size:13px
                        ">
                            ${recommendation.text}
                        </p>
                    ` : ""}

                    ${item.type === "pullup" ? `
                        <label>Modalidad</label>
                        <select data-mode="${index}">
                            <option value="assisted"
                                ${item.mode === "assisted"
                                    ? "selected" : ""}>
                                Asistidas
                            </option>
                            <option value="bodyweight"
                                ${item.mode === "bodyweight"
                                    ? "selected" : ""}>
                                Libres
                            </option>
                            <option value="weighted"
                                ${item.mode === "weighted"
                                    ? "selected" : ""}>
                                Con lastre
                            </option>
                        </select>
                    ` : ""}

                    ${item.skipped ? `
                        <p>Ejercicio omitido</p>
                    ` : `
                        <p style="font-size:12px;margin:8px 0">
                            ${weightLabel(item.type, item.mode)}
                        </p>

                        <div style="
                            display:grid;
                            grid-template-columns:28px 1fr 1fr 42px;
                            gap:8px;
                            align-items:center
                        ">
                            <small>#</small>
                            <small>Peso</small>
                            <small>Reps</small>
                            <small>Hecho</small>

                            ${item.sets.map((set, s) => `
                                <span>${s + 1}</span>

                                <input type="number"
                                    min="0" max="2000" step="0.1"
                                    style="margin:0;padding:10px 6px"
                                    data-ex="${index}"
                                    data-set="${s}"
                                    data-field="weight"
                                    aria-label="Peso serie ${s + 1}"
                                    value="${escapeHTML(set.weight)}"
                                    ${item.type === "pullup" &&
                                        item.mode === "bodyweight"
                                        ? "disabled" : ""}>

                                <input type="number"
                                    min="1" max="100" step="1"
                                    style="margin:0;padding:10px 6px"
                                    data-ex="${index}"
                                    data-set="${s}"
                                    data-field="reps"
                                    aria-label="Repeticiones serie ${s + 1}"
                                    value="${escapeHTML(set.reps)}">

                                <button
                                    data-done="${index}:${s}"
                                    aria-label="Completar serie ${s + 1}"
                                    aria-pressed="${set.done}"
                                    style="
                                        height:42px;
                                        border-radius:10px;
                                        font-size:20px;
                                        color:${set.done ? "#fff" : "var(--muted)"};
                                        background:${set.done
                                            ? "var(--success)"
                                            : "var(--background)"}
                                    ">
                                    ${set.done ? "✓" : "○"}
                                </button>
                            `).join("")}
                        </div>

                        <div style="
                            display:flex;
                            gap:8px;
                            margin-top:14px
                        ">
                            <button class="btn-secondary"
                                data-add-set="${index}">
                                + Serie
                            </button>

                            <button class="btn-secondary"
                                data-remove-set="${index}">
                                − Serie
                            </button>
                        </div>
                    `}

                    <button class="btn-secondary"
                        style="width:100%;margin-top:12px"
                        data-skip="${index}">
                        ${item.skipped
                            ? "Recuperar ejercicio"
                            : "Omitir ejercicio"}
                    </button>
                </div>
            `;
        }).join("")}

        <button class="btn-primary" id="finish-workout">
            FINALIZAR ENTRENAMIENTO
        </button>

        <button class="btn-secondary"
            style="width:100%;margin-top:12px"
            id="cancel-workout">
            Cancelar entrenamiento
        </button>
    `;

    function refreshStatus() {
        const items = data.activeWorkout.exercises
            .filter(item => !item.skipped);

        const total = items.reduce(
            (sum, item) => sum + item.sets.length, 0
        );

        const done = items.reduce(
            (sum, item) =>
                sum + item.sets.filter(set => set.done).length, 0
        );

        $("workout-status").textContent =
            `${done} de ${total} series completadas`;
    }

    refreshStatus();

    $("workout-date").onchange = event => {
        const date = event.target.value;

        if (!date || date > today()) {
            event.target.value = workout.date;
            return;
        }

        updateData(() => {
            workout.date = date;
        });
    };

    $("entrenar").querySelectorAll("[data-field]")
        .forEach(input => {
            input.oninput = () => {
                const item = workout.exercises[
                    Number(input.dataset.ex)
                ];

                const set = item.sets[
                    Number(input.dataset.set)
                ];

                const ok = updateData(() => {
                    set[input.dataset.field] = input.value;
                    set.done = false;
                });

                if (!ok) {
                    renderActiveWorkout();
                    return;
                }

                const button = $("entrenar").querySelector(
                    `[data-done="${input.dataset.ex}:${input.dataset.set}"]`
                );

                button.textContent = "○";
                button.style.background = "var(--background)";
                button.style.color = "var(--muted)";
                button.setAttribute("aria-pressed", "false");

                refreshStatus();
            };
        });

    $("entrenar").querySelectorAll("[data-done]")
        .forEach(button => {
            button.onclick = () => {
                const [e, s] = button.dataset.done
                    .split(":").map(Number);

                const set = workout.exercises[e].sets[s];

                if (!set.done && !validSet(set)) {
                    alert("Introduce un peso y repeticiones válidos.");
                    return;
                }

                updateData(() => {
                    set.done = !set.done;
                });

                renderActiveWorkout();
            };
        });

    $("entrenar").querySelectorAll("[data-mode]")
        .forEach(select => {
            select.onchange = () => {
                const item = workout.exercises[
                    Number(select.dataset.mode)
                ];

                if (item.sets.some(set => set.done) &&
                    !confirm("Cambiar modalidad reiniciará estas series.")) {
                    select.value = item.mode;
                    return;
                }

                updateData(() => {
                    item.mode = select.value;

                    item.sets.forEach(set => {
                        set.weight = item.mode === "bodyweight"
                            ? 0 : "";
                        set.reps = "";
                        set.done = false;
                    });
                });

                renderActiveWorkout();
            };
        });

    $("entrenar").querySelectorAll("[data-add-set]")
        .forEach(button => {
            button.onclick = () => {
                const item = workout.exercises[
                    Number(button.dataset.addSet)
                ];

                if (item.sets.length >= 20) return;

                updateData(() => {
                    item.sets.push({
                        weight: item.sets.at(-1)?.weight ?? "",
                        reps: "",
                        done: false
                    });

                    item.plannedSets = item.sets.length;
                });

                renderActiveWorkout();
            };
        });

    $("entrenar").querySelectorAll("[data-remove-set]")
        .forEach(button => {
            button.onclick = () => {
                const item = workout.exercises[
                    Number(button.dataset.removeSet)
                ];

                if (item.sets.length <= 1) return;

                if (item.sets.at(-1).done &&
                    !confirm("¿Eliminar la última serie completada?")) {
                    return;
                }

                updateData(() => {
                    item.sets.pop();
                    item.plannedSets = item.sets.length;
                });

                renderActiveWorkout();
            };
        });

    $("entrenar").querySelectorAll("[data-skip]")
        .forEach(button => {
            button.onclick = () => {
                const item = workout.exercises[
                    Number(button.dataset.skip)
                ];

                updateData(() => {
                    item.skipped = !item.skipped;
                });

                renderActiveWorkout();
            };
        });

    $("finish-workout").onclick = finishWorkout;

    $("cancel-workout").onclick = () => {
        if (!confirm("¿Descartar este entrenamiento?")) return;

        if (updateData(() => {
            data.activeWorkout = null;
        })) {
            renderWorkout();
            renderProfile();
        }
    };
}

function validSet(set) {
    const weight = Number(set.weight);
    const reps = Number(set.reps);

    return set.weight !== "" &&
        set.reps !== "" &&
        Number.isFinite(weight) &&
        weight >= 0 &&
        weight <= 2000 &&
        Number.isInteger(reps) &&
        reps >= 1 &&
        reps <= 100;
}

// ==========================================
// FINALIZAR ENTRENAMIENTO
// ==========================================

function finishWorkout() {
    const workout = data.activeWorkout;

    if (!workout) return;

    const completed = workout.exercises
        .filter(item => !item.skipped)
        .map(item => ({
            ...item,
            sets: item.sets
                .filter(set => set.done && validSet(set))
                .map(set => ({
                    weight: Number(set.weight),
                    reps: Number(set.reps)
                }))
        }))
        .filter(item => item.sets.length > 0);

    if (!completed.length) {
        alert("Completa al menos una serie.");
        return;
    }

    const incomplete = workout.exercises
        .filter(item => !item.skipped)
        .some(item => item.sets.some(set => !set.done));

    if (incomplete && !confirm(
        "Hay series pendientes. Solo se guardarán las completadas. ¿Continuar?"
    )) return;

    const saved = {
        ...workout,
        completedAt: new Date().toISOString(),
        exercises: completed
    };

    if (!updateData(() => {
        data.workouts.push(saved);
        data.activeWorkout = null;
    })) return;

    const upgrades = completed.filter(item =>
        getRecommendation(item).color === "var(--success)"
    );

    renderProfile();
    renderWorkout();
    renderProgress();
    showPage("progreso");

    alert(
        "¡Entrenamiento completado!\n\n" +
        (upgrades.length
            ? "Próxima sesión:\n" +
              upgrades.map(item =>
                  item.name + ": " +
                  getRecommendation(item).text
              ).join("\n")
            : "Sigue trabajando en tus repeticiones.")
    );
}

// ==========================================
// HISTORIAL INICIAL
// ==========================================

function renderProgress() {
    const workouts = data.workouts.slice().sort(
        (a, b) =>
            b.date.localeCompare(a.date) ||
            String(b.completedAt || "").localeCompare(
                String(a.completedAt || "")
            )
    );

    $("progreso").innerHTML = `
        <h2>Mi progreso</h2>

        <div class="card">
            <p>Entrenamientos completados</p>
            <div class="stat-value">${workouts.length}</div>
        </div>

        <h3>Historial de entrenamientos</h3>

        ${workouts.length === 0 ? `
            <div class="card">
                <p>Aún no tienes entrenamientos registrados.</p>
            </div>
        ` : workouts.map(workout => `
            <div class="card">
                <h3>${escapeHTML(workout.routineName)}</h3>
                <p>${escapeHTML(workout.date)}</p>

                ${workout.exercises.map(item => {
                    const recommendation = getRecommendation(item);

                    return `
                        <div style="
                            padding:12px 0;
                            border-bottom:1px solid var(--border)
                        ">
                            <strong>${escapeHTML(item.name)}</strong>

                            <p style="font-size:12px">
                                ${weightLabel(item.type, item.mode)}
                            </p>

                            <p style="font-size:13px">
                                ${item.sets.map(set =>
                                    `${set.weight} kg × ${set.reps}`
                                ).join(" / ")}
                            </p>

                            <p style="
                                color:${recommendation.color};
                                font-size:12px
                            ">
                                ${recommendation.text}
                            </p>
                        </div>
                    `;
                }).join("")}
            </div>
        `).join("")}
    `;
}

// ==========================================
// INSIGNIAS
// ==========================================

function renderAchievements() {
    $("insignias").innerHTML = `
        <h2>Mis insignias</h2>

        <div class="card">
            <h3>Colección de rangos</h3>

            <p style="margin-bottom:15px">
                Próximamente desbloquearás rangos
                individuales por ejercicio.
            </p>

            ${RANKS.map(rank => `
                <div style="
                    display:flex;
                    justify-content:space-between;
                    align-items:center;
                    padding:16px 0;
                    border-bottom:1px solid var(--border)
                ">
                    <span class="rank rank-${rank.css}">
                        🛡️ ${rank.name}
                    </span>

                    <small>🔒 Bloqueado</small>
                </div>
            `).join("")}
        </div>
    `;
}

// ==========================================
// INICIALIZACION
// ==========================================

function init() {
    renderProfile();
    renderWorkout();
    renderProgress();
    renderAchievements();

    document.querySelectorAll(".bottom-nav button")
        .forEach(button => {
            button.onclick = () => {
                showPage(button.dataset.page);
            };
        });

    showPage("inicio");
}

document.addEventListener("DOMContentLoaded", init);
