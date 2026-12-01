
"use strict";

// ==========================================
// CHATO FITNESS — RESPALDO DE DATOS
// ==========================================

const BACKUP_VERSION = 1;

// ==========================================
// EXPORTAR DATOS
// ==========================================

function exportFitnessData() {

    const backup = {
        application: "Chato Fitness",
        version: BACKUP_VERSION,
        exportedAt: new Date().toISOString(),
        data: clone(data)
    };

    const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `chato-fitness-backup-${today()}.json`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ==========================================
// VALIDAR RESPALDO
// ==========================================

function isValidDate(value) {

    if (typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(value + "T00:00:00Z");

    return Number.isFinite(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

function isValidExerciseConfig(item) {

    return item &&
        typeof item.id === "string" &&
        item.id.length > 0 &&
        typeof item.name === "string" &&
        item.name.trim().length > 0 &&
        ["machine", "barbell", "dumbbell", "pullup"]
            .includes(item.type) &&
        Number.isInteger(item.minReps) &&
        Number.isInteger(item.maxReps) &&
        item.minReps >= 1 &&
        item.maxReps <= 100 &&
        item.minReps <= item.maxReps;
}

function isValidWorkout(workout, active = false) {

    if (!workout ||
        typeof workout.id !== "string" ||
        typeof workout.routineId !== "string" ||
        typeof workout.routineName !== "string" ||
        !isValidDate(workout.date) ||
        !Array.isArray(workout.exercises)) {
        return false;
    }

    if (workout.bodyWeight !== null &&
        (!Number.isFinite(workout.bodyWeight) ||
         workout.bodyWeight < 25 ||
         workout.bodyWeight > 350)) {
        return false;
    }

    return workout.exercises.every(item => {

        if (!isValidExerciseConfig(item) ||
            !Array.isArray(item.sets) ||
            item.sets.length < 1 ||
            item.sets.length > 20 ||
            !Number.isInteger(item.plannedSets) ||
            item.plannedSets < 1 ||
            item.plannedSets > 20) {
            return false;
        }

        if (item.type === "pullup" &&
            !["assisted", "bodyweight", "weighted"]
                .includes(item.mode)) {
            return false;
        }

        return item.sets.every(set => {

            if (!set || typeof set !== "object") {
                return false;
            }

            if (active) {

                if (typeof set.done !== "boolean") {
                    return false;
                }

                if (set.done) return validSet(set);

                return ["string", "number"]
                    .includes(typeof set.weight) &&
                    ["string", "number"]
                    .includes(typeof set.reps);
            }

            return typeof set.weight === "number" &&
                typeof set.reps === "number" &&
                validSet(set);
        });
    });
}

function validateFitnessBackup(backup) {

    if (!backup ||
        backup.application !== "Chato Fitness" ||
        backup.version !== BACKUP_VERSION ||
        !backup.data) {
        return false;
    }

    const restored = backup.data;

    if (!restored.profile ||
        typeof restored.profile.name !== "string" ||
        !Array.isArray(restored.routines) ||
        !Array.isArray(restored.workouts) ||
        !Array.isArray(restored.achievements)) {
        return false;
    }

    const profile = restored.profile;

    if (profile.weight !== null &&
        (!Number.isFinite(profile.weight) ||
         profile.weight < 25 ||
         profile.weight > 350)) {
        return false;
    }

    if (profile.height !== null &&
        (!Number.isFinite(profile.height) ||
         profile.height < 100 ||
         profile.height > 250)) {
        return false;
    }

    const validRoutines = restored.routines.every(routine => {

        return routine &&
            typeof routine.id === "string" &&
            typeof routine.name === "string" &&
            Array.isArray(routine.exercises) &&
            routine.exercises.every(item =>
                isValidExerciseConfig(item) &&
                Number.isInteger(item.sets) &&
                item.sets >= 1 &&
                item.sets <= 20
            );
    });

    if (!validRoutines) return false;

    if (!restored.workouts.every(
        workout => isValidWorkout(workout)
    )) {
        return false;
    }

    if (restored.activeWorkout !== null &&
        !isValidWorkout(restored.activeWorkout, true)) {
        return false;
    }

    return true;
}

// ==========================================
// IMPORTAR DATOS
// ==========================================

async function importFitnessData(file) {

    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
        alert("El archivo supera el límite de 10 MB.");
        return;
    }

    try {

        const content = await file.text();
        const backup = JSON.parse(content);

        if (!validateFitnessBackup(backup)) {
            alert(
                "El archivo no es un respaldo válido " +
                "de Chato Fitness."
            );
            return;
        }

        const restored = backup.data;

        const confirmed = confirm(
            "Se encontraron:\n\n" +
            restored.workouts.length + " entrenamientos\n" +
            restored.routines.length + " rutinas\n\n" +
            "IMPORTANTE: se reemplazarán los datos actuales.\n" +
            "Exporta un respaldo antes si deseas conservarlos.\n\n" +
            "¿Deseas continuar?"
        );

        if (!confirmed) return;

        const previous = clone(data);

        data = clone(restored);

        if (!saveData()) {
            data = previous;
            return;
        }

        renderProfile();
        renderWorkout();
        renderProgress();
        renderAchievements();

        showPage("inicio");

        alert("¡Respaldo restaurado correctamente!");

    } catch (error) {

        console.error(error);

        alert(
            "No se pudo importar el archivo. " +
            "Comprueba que sea un respaldo JSON válido."
        );
    }
}

// ==========================================
// PANEL DE RESPALDOS
// ==========================================

function renderBackupPanel() {

    const container = $("inicio");

    if (!container) return;

    $("backup-panel")?.remove();

    const panel = document.createElement("div");

    panel.id = "backup-panel";
    panel.className = "card";
    panel.style.marginTop = "20px";

    panel.innerHTML = `

        <h3>Mis datos y respaldos</h3>

        <p style="
            font-size:13px;
            margin-bottom:16px
        ">
            Tus entrenamientos se guardan en este
            navegador. Exporta una copia periódicamente
            para proteger tu progreso.
        </p>

        <div style="
            background:var(--background);
            border-radius:12px;
            padding:14px;
            margin-bottom:16px
        ">
            <p class="card-title">
                ALMACENAMIENTO LOCAL
            </p>

            <strong style="color:var(--success)">
                Guardado automático
            </strong>

            <p style="font-size:12px;margin-top:6px">
                ${data.workouts.length} entrenamientos ·
                ${data.routines.length} rutinas
            </p>
        </div>

        <button
            class="btn-primary"
            id="export-backup"
        >
            ↓ Exportar mis datos
        </button>

        <button
            class="btn-secondary"
            id="import-backup"
            style="width:100%;margin-top:10px"
        >
            ↑ Importar respaldo
        </button>

        <input
            type="file"
            id="backup-file"
            accept=".json,application/json"
            hidden
        >

        <p style="
            font-size:11px;
            margin-top:14px
        ">
            Sin cuenta de usuario.
            Sin almacenamiento en la nube.
            Tus datos permanecen en tu dispositivo.
        </p>

    `;

    container.appendChild(panel);

    $("export-backup").onclick = exportFitnessData;

    $("import-backup").onclick = () => {
        $("backup-file").click();
    };

    $("backup-file").onchange = async event => {

        const file = event.target.files[0];

        await importFitnessData(file);

        event.target.value = "";
    };
}

// ==========================================
// INTEGRACION CON EL PERFIL
// ==========================================

const backupOriginalRenderProfile = renderProfile;

renderProfile = function () {

    backupOriginalRenderProfile();

    renderBackupPanel();
};
