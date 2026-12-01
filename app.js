
"use strict";

// ==========================================
// CHATO FITNESS
// Configuración inicial
// ==========================================

const STORAGE_KEY = "chatoFitness_v1";

const DEFAULT_DATA = {
    profile: {
        name: "",
        weight: null,
        height: null
    },
    workouts: [],
    achievements: []
};

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            const parsed = JSON.parse(saved);

            return {
                profile: {
                    ...DEFAULT_DATA.profile,
                    ...parsed.profile
                },
                workouts: Array.isArray(parsed.workouts)
                    ? parsed.workouts : [],
                achievements: Array.isArray(parsed.achievements)
                    ? parsed.achievements : []
            };
        }
    } catch (error) {
        console.error("Error al cargar los datos:", error);
    }

    return JSON.parse(JSON.stringify(DEFAULT_DATA));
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
        console.error("Error al guardar:", error);
        return false;
    }
}

// ==========================================
// SISTEMA DE NAVEGACIÓN
// ==========================================

function showPage(pageId) {
    const target = document.getElementById(pageId);

    if (!target) return;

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
// PERFIL PERSONAL
// ==========================================

function renderProfile() {
    const container = document.getElementById("inicio");

    container.innerHTML = `
        <h2>Mi perfil</h2>

        <div class="card" style="text-align:center">
            <div style="font-size:55px">🛡️</div>

            <p class="card-title">RANGO GENERAL</p>

            <div class="stat-value">
                SIN CLASIFICAR
            </div>

            <p style="font-size:13px;margin-top:10px">
                Registra tus entrenamientos para
                desbloquear tu primer rango.
            </p>
        </div>

        <div class="card">
            <h3>Mis datos</h3>

            <form id="profile-form">
                <label for="profile-name">
                    Nombre o alias
                </label>

                <input
                    id="profile-name"
                    type="text"
                    maxlength="40"
                    placeholder="Tu nombre"
                    required
                >

                <label for="profile-weight">
                    Peso corporal (kg)
                </label>

                <input
                    id="profile-weight"
                    type="number"
                    min="25"
                    max="350"
                    step="0.1"
                    placeholder="Ej. 75"
                    required
                >

                <label for="profile-height">
                    Altura (cm)
                </label>

                <input
                    id="profile-height"
                    type="number"
                    min="100"
                    max="250"
                    step="1"
                    placeholder="Ej. 175"
                    required
                >

                <button
                    type="submit"
                    class="btn-primary"
                >
                    Guardar perfil
                </button>

                <p
                    id="profile-message"
                    role="status"
                    style="margin-top:12px;text-align:center"
                ></p>
            </form>
        </div>

        <div class="card">
            <h3>Mis estadísticas</h3>

            <p class="card-title">
                Entrenamientos completados
            </p>

            <div class="stat-value">
                ${data.workouts.length}
            </div>

            <hr style="
                border:0;
                border-top:1px solid var(--border);
                margin:16px 0;
            ">

            <p class="card-title">
                Insignias desbloqueadas
            </p>

            <div class="stat-value">
                ${data.achievements.length}
            </div>
        </div>

        <button
            id="start-workout"
            class="btn-primary"
        >
            INICIAR ENTRENAMIENTO
        </button>
    `;

    document.getElementById("profile-name").value =
        data.profile.name || "";

    document.getElementById("profile-weight").value =
        data.profile.weight ?? "";

    document.getElementById("profile-height").value =
        data.profile.height ?? "";

    document.getElementById("profile-form")
        .addEventListener("submit", saveProfile);

    document.getElementById("start-workout")
        .addEventListener("click", () => {
            showPage("entrenar");
        });
}

function saveProfile(event) {
    event.preventDefault();

    const name = document
        .getElementById("profile-name")
        .value.trim();

    const weight = Number(document
        .getElementById("profile-weight").value);

    const height = Number(document
        .getElementById("profile-height").value);

    const message = document
        .getElementById("profile-message");

    if (
        !name ||
        !Number.isFinite(weight) ||
        !Number.isFinite(height) ||
        weight < 25 ||
        weight > 350 ||
        height < 100 ||
        height > 250
    ) {
        message.style.color = "#EF4444";
        message.textContent = "Revisa tus datos.";
        return;
    }

    const previousProfile = data.profile;

    data.profile = {
        name,
        weight,
        height
    };

    if (saveData()) {
        message.style.color = "var(--success)";
        message.textContent = "✓ Perfil guardado correctamente";
    } else {
        data.profile = previousProfile;
        message.style.color = "#EF4444";
        message.textContent = "No se pudieron guardar los datos.";
    }
}

// ==========================================
// PANTALLAS INICIALES
// ==========================================

function renderWorkout() {
    document.getElementById("entrenar").innerHTML = `
        <h2>Entrenamiento</h2>

        <div class="card" style="text-align:center">
            <div style="font-size:45px">🏋️</div>
            <h3>Zona de entrenamiento</h3>
            <p>
                Próximamente podrás registrar
                tus ejercicios, series, pesos
                y repeticiones.
            </p>
        </div>
    `;
}

function renderProgress() {
    document.getElementById("progreso").innerHTML = `
        <h2>Mi progreso</h2>

        <div class="card" style="text-align:center">
            <div style="font-size:45px">📈</div>
            <h3>Tu evolución</h3>
            <p>
                Aquí podrás comparar tu rendimiento
                semana tras semana.
            </p>
        </div>
    `;
}

function renderAchievements() {
    const ranks = [
        { name: "Hierro", css: "iron" },
        { name: "Bronce", css: "bronze" },
        { name: "Plata", css: "silver" },
        { name: "Oro", css: "gold" },
        { name: "Platino", css: "platinum" },
        { name: "Diamante", css: "diamond" }
    ];

    document.getElementById("insignias").innerHTML = `
        <h2>Mis insignias</h2>

        <div class="card">
            <h3>Colección de rangos</h3>

            <p style="margin-bottom:20px">
                Mejora tu fuerza y desbloquea
                nuevas insignias.
            </p>

            ${ranks.map(rank => `
                <div style="
                    display:flex;
                    align-items:center;
                    justify-content:space-between;
                    padding:16px 0;
                    border-bottom:1px solid var(--border);
                ">
                    <span class="rank rank-${rank.css}">
                        🛡️ ${rank.name}
                    </span>

                    <span style="font-size:12px;color:var(--muted)">
                        🔒 Bloqueado
                    </span>
                </div>
            `).join("")}
        </div>
    `;
}

// ==========================================
// INICIALIZACIÓN
// ==========================================

function init() {
    renderProfile();
    renderWorkout();
    renderProgress();
    renderAchievements();

    document.querySelectorAll(".bottom-nav button")
        .forEach(button => {
            button.addEventListener("click", () => {
                showPage(button.dataset.page);
            });
        });

    showPage("inicio");
}

document.addEventListener("DOMContentLoaded", init);
