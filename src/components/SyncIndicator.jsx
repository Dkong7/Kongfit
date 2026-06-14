// src/components/SyncIndicator.jsx
// ─── Indicador visual de sincronización con Kong Office ──────────────────────
// Muestra un badge compacto con el estado de conexión y sync.
// Se integra en el header o junto al botón de guardar.
//
// USO:
//   <SyncIndicator syncState={syncState} syncMessage={syncMessage} isOnline={isOnline} />
// ─────────────────────────────────────────────────────────────────────────────

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner, faCheck, faXmark, faWifi, faLinkSlash } from '@fortawesome/free-solid-svg-icons';

const stateConfig = {
  idle: {
    bg: 'bg-stone-200',
    text: 'text-stone-500',
    border: 'border-stone-300',
    icon: null,
    label: 'MAGI.OS',
  },
  syncing: {
    bg: 'bg-amber-100',
    text: 'text-amber-700',
    border: 'border-amber-400',
    icon: faSpinner,
    spin: true,
    label: 'SYNCING',
  },
  success: {
    bg: 'bg-[#39ff14]/20',
    text: 'text-emerald-700',
    border: 'border-[#39ff14]',
    icon: faCheck,
    label: 'SYNC OK',
  },
  error: {
    bg: 'bg-red-100',
    text: 'text-red-700',
    border: 'border-red-400',
    icon: faXmark,
    label: 'OFFLINE',
  },
};

export default function SyncIndicator({ syncState = 'idle', syncMessage = '', isOnline = null }) {
  const config = stateConfig[syncState] || stateConfig.idle;

  return (
    <div className="flex items-center gap-2">
      {/* Connection dot */}
      {isOnline !== null && (
        <div 
          className={`w-2 h-2 rounded-full transition-colors duration-500 ${
            isOnline ? 'bg-[#39ff14] shadow-[0_0_6px_#39ff14]' : 'bg-red-500'
          }`} 
          title={isOnline ? 'Kong Office conectado' : 'Kong Office desconectado'}
        />
      )}

      {/* Status badge */}
      <div className={`
        flex items-center gap-1.5 px-3 py-1 rounded-sm
        border ${config.border} ${config.bg}
        transition-all duration-300
      `}>
        {config.icon && (
          <FontAwesomeIcon 
            icon={config.icon} 
            className={`text-[10px] ${config.text}`}
            spin={config.spin || false}
          />
        )}
        <span className={`text-[9px] font-black uppercase tracking-[0.15em] ${config.text}`}>
          {config.label}
        </span>
      </div>

      {/* Tooltip message (solo cuando no es idle) */}
      {syncMessage && syncState !== 'idle' && (
        <span className={`text-[10px] font-bold ${config.text} hidden md:inline`}>
          {syncMessage}
        </span>
      )}
    </div>
  );
}