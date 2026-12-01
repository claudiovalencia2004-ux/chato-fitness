
"use strict";

// ==========================================
// CHATO FITNESS — MOTOR DE RANGOS V1
// Umbrales de videojuego provisionales.
// No representan estándares clínicos
// ni percentiles poblacionales.
// ==========================================

window.FitnessRanks = (() => {

    const TIERS = [
        { name: "Hierro", css: "iron", color: "#858585" },
        { name: "Bronce", css: "bronze", color: "#B77942" },
        { name: "Plata", css: "silver", color: "#A7B9CB" },
        { name: "Oro", css: "gold", color: "#D4AF37" },
        { name: "Platino", css: "platinum", color: "#52B9AA" },
        { name: "Diamante", css: "diamond", color: "#62BFFF" }
    ];

    const REFERENCE_WEIGHT = 76;

    // Objetivos de juego a 8 repeticiones.
    // Mancuernas: peso por mancuerna.
    // Barra: peso total.

    const TARGETS = {
        incline: [10, 15, 20, 25, 32.5, 40],
        military: [8, 12, 16, 20, 26, 32],
        lateral: [4, 6, 8, 12, 16, 20],
        preacher: [5, 8, 12, 16, 20, 24],
        skull: [10, 15, 20, 30, 40, 50],
        rdl: [30, 45, 60, 80, 100, 130]
    };

    const PERSONAL_TARGETS = [
        1.00,
        1.05,
        1.10,
        1.20,
        1.35,
        1.50
    ];

    const PULLUP_TARGETS = [
        0.40,
        0.65,
        0.90,
        1.15,
        1.40,
        1.65
    ];

    function estimatedRM(weight, reps) {
        weight = Number(weight);
        reps = Number(reps);

        if (
            !Number.isFinite(weight) ||
            !Number.isFinite(reps) ||
            weight <= 0 ||
            reps < 1 ||
            reps > 12
        ) {
            return null;
        }

        if (reps === 1) return weight;

        return weight * (1 + reps / 30);
    }

    function effectiveWeight(item, set, bodyWeight) {
        const weight = Number(set.weight);

        if (!Number.isFinite(weight) || weight < 0) {
            return null;
        }

        if (item.type !== "pullup") {
            return weight;
        }

        bodyWeight = Number(bodyWeight);

        if (!Number.isFinite(bodyWeight) ||
            bodyWeight <= 0) {
            return null;
        }

        if (item.mode === "assisted") {
            return weight < bodyWeight
                ? bodyWeight - weight
                : null;
        }

        if (item.mode === "weighted") {
            return bodyWeight + weight;
        }

        return bodyWeight;
    }

    function bestPerformance(item, bodyWeight) {
        if (!item || !Array.isArray(item.sets)) {
            return null;
        }

        let best = null;

        for (const set of item.sets) {

            const effective = effectiveWeight(
                item,
                set,
                bodyWeight
            );

            if (effective === null) continue;

            const rm = estimatedRM(
                effective,
                set.reps
            );

            if (rm === null) continue;

            if (!best || rm > best.rm) {
                best = {
                    rm,
                    weight: Number(set.weight),
                    reps: Number(set.reps),
                    effectiveWeight: effective,
                    mode: item.mode || null
                };
            }
        }

        return best;
    }

    function calculateTier(score, thresholds) {

        if (!Number.isFinite(score)) {
            return null;
        }

        let index = -1;

        thresholds.forEach((threshold, i) => {
            if (score >= threshold - 0.0000001) {
                index = i;
            }
        });

        if (index === -1) {
            return {
                index: -1,
                name: "Sin clasificar",
                css: "",
                color: "#94A3B8",
                progress: Math.max(
                    0,
                    Math.min(100, score / thresholds[0] * 100)
                ),
                next: TIERS[0].name,
                nextThreshold: thresholds[0]
            };
        }

        const current = TIERS[index];

        if (index === TIERS.length - 1) {
            return {
                ...current,
                index,
                progress: 100,
                next: null,
                nextThreshold: null
            };
        }

        const lower = thresholds[index];
        const upper = thresholds[index + 1];

        const progress = Math.max(
            0,
            Math.min(
                100,
                (score - lower) / (upper - lower) * 100
            )
        );

        return {
            ...current,
            index,
            progress,
            next: TIERS[index + 1].name,
            nextThreshold: upper
        };
    }

    function evaluate(item, bodyWeight, baseline) {

        const best = bestPerformance(item, bodyWeight);

        if (!best) return null;

        bodyWeight = Number(bodyWeight);

        let score;
        let thresholds;
        let system;

        if (item.type === "pullup") {

            if (!Number.isFinite(bodyWeight) ||
                bodyWeight <= 0) return null;

            score = best.rm / bodyWeight;
            thresholds = PULLUP_TARGETS;
            system = "Fuerza relativa estimada";

        } else if (
            TARGETS[item.id] &&
            Number.isFinite(bodyWeight) &&
            bodyWeight > 0
        ) {

            score = best.rm / bodyWeight;

            thresholds = TARGETS[item.id].map(
                weight =>
                    estimatedRM(weight, 8) /
                    REFERENCE_WEIGHT
            );

            system = "Fuerza relativa de juego";

        } else {

            const initial = Number(baseline);

            if (!Number.isFinite(initial) ||
                initial <= 0) return null;

            score = best.rm / initial;
            thresholds = PERSONAL_TARGETS;
            system = "Progreso personal";
        }

        const rank = calculateTier(score, thresholds);

        return {
            ...rank,
            score,
            system,
            best,
            improvement:
                system === "Progreso personal"
                    ? (score - 1) * 100
                    : null
        };
    }

    function getExerciseHistory(workouts, exerciseId) {

        return workouts
            .slice()
            .sort((a, b) =>
                a.date.localeCompare(b.date) ||
                String(a.completedAt || "").localeCompare(
                    String(b.completedAt || "")
                )
            )
            .flatMap(workout =>
                workout.exercises
                    .filter(item => item.id === exerciseId)
                    .map(item => ({
                        item,
                        date: workout.date,
                        bodyWeight: workout.bodyWeight
                    }))
            );
    }

    function getExerciseRank(workouts, exerciseId) {

        const history = getExerciseHistory(
            workouts,
            exerciseId
        );

        if (!history.length) return null;

        let baseline = null;

        for (const entry of history) {
            const performance = bestPerformance(
                entry.item,
                entry.bodyWeight
            );

            if (performance) {
                baseline = performance.rm;
                break;
            }
        }

        let bestRank = null;
        let currentRank = null;

        for (const entry of history) {

            const result = evaluate(
                entry.item,
                entry.bodyWeight,
                baseline
            );

            if (!result) continue;

            currentRank = {
                ...result,
                date: entry.date
            };

            if (
                !bestRank ||
                result.index > bestRank.index ||
                (
                    result.index === bestRank.index &&
                    result.score > bestRank.score
                )
            ) {
                bestRank = {
                    ...result,
                    date: entry.date
                };
            }
        }

        if (!bestRank) return null;

        return {
            exerciseId,
            name: history.at(-1).item.name,
            baseline,
            bestRank,
            currentRank
        };
    }

    function getAllRanks(workouts) {

        const ids = new Set();

        workouts.forEach(workout => {
            workout.exercises.forEach(item => {
                ids.add(item.id);
            });
        });

        return [...ids]
            .map(id => getExerciseRank(workouts, id))
            .filter(Boolean);
    }

    function getAchievements(workouts) {

        return getAllRanks(workouts).flatMap(item => {

            if (item.bestRank.index < 0) return [];

            return TIERS
                .slice(0, item.bestRank.index + 1)
                .map((tier, index) => ({
                    id: `${item.exerciseId}-${index}`,
                    exerciseId: item.exerciseId,
                    exerciseName: item.name,
                    rank: tier.name,
                    css: tier.css,
                    color: tier.color
                }));
        });
    }

    function getOverallRank(workouts) {

        const ranks = getAllRanks(workouts)
            .filter(item => item.bestRank.index >= 0);

        if (!ranks.length) {
            return {
                name: "Sin clasificar",
                color: "#94A3B8",
                index: -1,
                progress: 0
            };
        }

        const average = ranks.reduce(
            (sum, item) => sum + item.bestRank.index,
            0
        ) / ranks.length;

        const index = Math.floor(average);

        return {
            ...TIERS[index],
            index,
            progress: index === 5
                ? 100
                : (average - index) * 100
        };
    }

    return {
        TIERS,
        TARGETS,
        estimatedRM,
        bestPerformance,
        evaluate,
        getExerciseRank,
        getAllRanks,
        getAchievements,
        getOverallRank
    };

})();
