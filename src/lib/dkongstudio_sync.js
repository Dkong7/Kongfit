// src/lib/dkongstudio_sync.js
const SYNC_URL = 'https://kongfit.duckdns.org/api/4app/sync';
const SYNC_URL_FALLBACK = 'http://209.126.77.41:8082/api/4app/sync';
const TIMEOUT_MS = 8000;
const MAX_RETRIES = 2;

export async function syncWithDkongstudio(data, source = '4app') {
  const payload = { ...data, source, synced_at: new Date().toISOString() };
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const url = attempt === 0 ? SYNC_URL : SYNC_URL_FALLBACK;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (res.ok) {
        const body = await res.json().catch(() => ({}));
        console.log(`[MAGI.OS] Sync OK → ${source} → ${url}`);
        return { ok: true, status: 'success', message: `Sincronizado (${body.date || data.date || '?'})` };
      }
    } catch (err) {
      console.warn(`[MAGI.OS] Intento ${attempt + 1} falló: ${err.message}`);
    }
  }
  return { ok: false, status: 'error', message: 'Kong Office no responde.' };
}

export async function checkSyncStatus() {
  try {
    const res = await fetch(SYNC_URL.replace('/api/4app/sync', '/api/pendientes/count'), {
      method: 'GET', signal: AbortSignal.timeout(3000),
    });
    return res.ok;
  } catch { return false; }
}
