// src/lib/useSyncStatus.js
// ─── Hook de estado de sincronización con Kong Office ────────────────────────
// Maneja el ciclo: idle → syncing → success/error → idle
// Compartido por 4-App y KongFit.
//
// USO:
//   const { syncState, syncMessage, triggerSync, isOnline } = useSyncStatus('4app');
//   <button onClick={() => triggerSync(formData)} disabled={syncState === 'syncing'}>
//     {syncState === 'syncing' ? 'Enviando...' : 'Sync'}
//   </button>
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useCallback, useRef } from 'react';
import { syncWithDkongstudio, checkSyncStatus } from './dkongstudio_sync';

// Estados posibles: 'idle' | 'syncing' | 'success' | 'error'
const RESET_DELAY = 4000; // ms antes de volver a idle

/**
 * @param {string} source - '4app' | 'kongfit'
 * @returns {{ syncState, syncMessage, triggerSync, isOnline }}
 */
export function useSyncStatus(source = '4app') {
  const [syncState, setSyncState]     = useState('idle');
  const [syncMessage, setSyncMessage] = useState('');
  const [isOnline, setIsOnline]       = useState(null); // null = no chequeado aún
  const timerRef = useRef(null);

  // Check de conexión al montar
  useEffect(() => {
    let cancelled = false;
    checkSyncStatus().then(ok => {
      if (!cancelled) setIsOnline(ok);
    });
    return () => { cancelled = true; };
  }, []);

  // Limpieza de timer al desmontar
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const triggerSync = useCallback(async (data) => {
    // Limpiar timer anterior si existe
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setSyncState('syncing');
    setSyncMessage('Sincronizando con Kong Office...');

    const result = await syncWithDkongstudio(data, source);

    setSyncState(result.status);
    setSyncMessage(result.message);
    setIsOnline(result.ok);

    // Auto-reset a idle después de RESET_DELAY
    timerRef.current = setTimeout(() => {
      setSyncState('idle');
      setSyncMessage('');
      timerRef.current = null;
    }, RESET_DELAY);

    return result;
  }, [source]);

  return { syncState, syncMessage, triggerSync, isOnline };
}