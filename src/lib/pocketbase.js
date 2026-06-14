// src/lib/pocketbase.js
// ─── PocketBase clients para KongFit ─────────────────────────────────────────
// pb       → PB :8092 (KongFit: users, logs de fitness/nutrición)
// pb4app   → PB :8091 (4-App: diario completo, exercise_bank, tasks)
//
// Ambos pasan por Nginx reverse proxy via HTTPS para evitar CORS.
// ─────────────────────────────────────────────────────────────────────────────

import PocketBase from 'pocketbase';

// ── KongFit PocketBase (read/write) ──────────────────────────────────────────
// Nginx: /pb-kongfit/ → localhost:8092
export const pb = new PocketBase('https://kongfit.duckdns.org/pb-kongfit/');

// ── 4-App PocketBase (read-only desde KongFit) ──────────────────────────────
// Nginx: /pb-4app/ → localhost:8091
// Usado por SocialModule para leer logs diarios, tasks, mood, etc.
export const pb4app = new PocketBase('https://kongfit.duckdns.org/pb-4app/');

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Obtiene los logs diarios de 4-App para el módulo Social.
 * Lee de PB :8091 (4-App) via proxy.
 * @param {number} limit - Cantidad de registros a traer
 * @returns {Promise<Array>} - Logs ordenados por fecha DESC
 */
export async function fetch4AppLogs(limit = 7) {
  try {
    const records = await pb4app.collection('logs').getList(1, limit, {
      sort: '-date',
      requestKey: null,
    });
    return records.items;
  } catch (err) {
    console.warn('[PB] Error leyendo logs de 4-App:', err.message);
    return [];
  }
}

/**
 * Obtiene el exercise_bank completo de 4-App.
 * KongFit usa este banco para el módulo de fitness.
 * @returns {Promise<Array>}
 */
export async function fetchExerciseBank() {
  try {
    const records = await pb4app.collection('exercise_bank').getFullList({
      requestKey: null,
    });
    return records;
  } catch (err) {
    console.warn('[PB] Error leyendo exercise_bank:', err.message);
    return [];
  }
}

/**
 * Verifica si ambas PocketBase están accesibles.
 * @returns {Promise<{kongfit: boolean, d4app: boolean}>}
 */
export async function checkPBHealth() {
  const check = async (client) => {
    try {
      await client.health.check();
      return true;
    } catch {
      return false;
    }
  };
  const [kongfit, d4app] = await Promise.all([check(pb), check(pb4app)]);
  return { kongfit, d4app };
}

// Alias for FitnessModule compatibility
export const pbBank = pb4app;
