// src/components/Navbar.jsx
// ─── KongFit Navbar — Cream Glassmorphism + Sync ─────────────────────────
// Mobile: Row 1 (Logo + Timer + Save + Avatar), Row 2 (Tabs + Sync Bars)
// Desktop: Single row, everything fits
// ─────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChartLine, faUsers, faFloppyDisk, faRightFromBracket,
  faCheck, faSpinner, faXmark, faDumbbell, faUtensils,
  faStopwatch, faPlay, faPause, faStop
} from '@fortawesome/free-solid-svg-icons';
import { pb } from '../lib/pocketbase';
import SyncIndicator from './SyncIndicator';

// ── SyncBar ──────────────────────────────────────────────────────────────
function SyncBar({ label, pct, color }) {
  return (
    <div className="flex flex-col gap-0.5 min-w-[70px] flex-1">
      <div className="flex justify-between">
        <span style={{ color }} className="text-[7px] font-black tracking-[2px] uppercase font-mono">{label}</span>
        <span style={{ color }} className="text-[7px] font-black font-mono">{pct}%</span>
      </div>
      <div className="h-[3px] overflow-hidden rounded-full" style={{ background: 'rgba(0,0,0,0.08)', border: `1px solid ${color}33` }}>
        <div className="h-full transition-[width] duration-700 rounded-full" style={{ width: `${pct}%`, background: color, boxShadow: `0 0 4px ${color}` }} />
      </div>
    </div>
  );
}

// ── NavBtn ───────────────────────────────────────────────────────────────
function NavBtn({ id, icon, label, color, activeTab, onClick }) {
  const active = activeTab === id;
  return (
    <button
      onClick={() => onClick(id)}
      className="flex flex-col items-center justify-center gap-0.5 h-full cursor-pointer border-none transition-all"
      style={{
        minWidth: '44px', padding: '0 8px',
        background: active ? `${color}18` : 'transparent',
        color: active ? color : '#8b7d6b',
        borderBottom: active ? `3px solid ${color}` : '3px solid transparent',
      }}
    >
      <FontAwesomeIcon icon={icon} className="text-sm" />
      <span className="text-[7px] font-black tracking-[1.5px] font-mono whitespace-nowrap">{label}</span>
    </button>
  );
}

// ── Navbar ───────────────────────────────────────────────────────────────
export const Navbar = ({
  dailyProgress = 0, globalProgress = 0,
  activeTab, setActiveTab,
  onSave, isSaving, saveStatus,
  onTimerStop,
  syncState = 'idle', syncMessage = '', isOnline = null,
}) => {
  const user = pb.authStore.model;

  // ── Timer state ────────────────────────────────────────────────────────
  const [timer, setTimer]     = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone]       = useState(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const handleStop = () => {
    setRunning(false);
    if (timer > 0) { setDone(timer); onTimerStop?.(timer); }
    setTimer(0);
  };

  const fmt = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return h > 0
      ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
      : `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const fmtDone = (s) => { const m = Math.floor(s / 60); return m > 0 ? `${m}m` : `${s}s`; };

  const handleLogout = () => { pb.authStore.clear(); window.location.href = '/'; };

  const tabs = [
    { id: 'fitness',   icon: faDumbbell,  label: 'FITNESS',   labelShort: 'FIT',    color: '#16a34a' },
    { id: 'nutrition', icon: faUtensils,   label: 'NUTRITION', labelShort: 'NUTRI',  color: '#d30000' },
    { id: 'analytics', icon: faChartLine,  label: 'STATS',     labelShort: 'STATS',  color: '#b45309' },
    { id: 'social',    icon: faUsers,      label: 'SOCIAL',    labelShort: 'SOCIAL', color: '#0891b2' },
  ];

  return (
    <nav className="w-full sticky top-0 z-50" style={{ background: 'rgba(244,239,230,0.85)', backdropFilter: 'blur(20px)', borderBottom: '2px solid rgba(180,160,130,0.4)', boxShadow: '0 4px 24px rgba(120,100,70,0.12)' }}>

      {/* ═══ ROW 1: Logo + Tabs(desktop) + Timer + Sync + Save + Profile ═══ */}
      <div className="flex items-stretch h-[52px] px-2 gap-1">

        {/* LOGO */}
        <button onClick={() => setActiveTab('fitness')}
          className="flex items-center gap-2 pr-3 flex-shrink-0 bg-transparent border-none cursor-pointer"
          style={{ borderRight: '1px solid rgba(180,160,130,0.3)' }}>
          <img src="/logo.svg" alt="K" className="h-7 drop-shadow-sm"
            onError={e => { e.target.style.display = 'none'; }} />
          <div className="hidden sm:flex flex-col leading-tight">
            <span className="text-amber-900 font-mono text-[10px] font-black tracking-[3px]">KONGFIT</span>
            <span className="text-emerald-700 text-[7px] tracking-[2px] font-mono">MAGI OS</span>
          </div>
        </button>

        {/* TABS — desktop only */}
        <div className="hidden md:flex items-stretch">
          {tabs.map(t => (
            <NavBtn key={t.id} {...t} activeTab={activeTab} onClick={setActiveTab} />
          ))}
        </div>

        {/* TIMER — flex center */}
        <div className="flex-1 flex justify-center items-center min-w-0 px-1">
          <div className={`flex items-center gap-1.5 px-2 py-1 border-2 transition-all duration-300 rounded-lg ${
            running
              ? 'border-emerald-500 bg-emerald-500/10 shadow-[0_0_12px_rgba(22,163,74,0.2)]'
              : 'border-stone-300 bg-white/40'
          }`}>
            <FontAwesomeIcon icon={faStopwatch}
              className={`text-xs flex-shrink-0 ${running ? 'text-emerald-600' : 'text-stone-400'}`} />

            <span className={`font-mono font-black tracking-[2px] text-base min-w-[50px] text-center ${
              running ? 'text-emerald-700' : 'text-stone-700'
            }`} style={running ? { textShadow: '0 0 8px rgba(22,163,74,0.3)' } : {}}>
              {fmt(timer)}
            </span>

            <div className="flex gap-1">
              <button onClick={() => setRunning(r => !r)}
                className="w-6 h-6 flex items-center justify-center text-[10px] border-none cursor-pointer rounded"
                style={{
                  background: running ? '#16a34a' : '#92400e',
                  color: running ? '#fff' : '#fbbf24',
                }}>
                <FontAwesomeIcon icon={running ? faPause : faPlay} />
              </button>
              {timer > 0 && (
                <button onClick={handleStop}
                  className="w-6 h-6 flex items-center justify-center text-[10px] bg-red-600 text-white border-none cursor-pointer rounded">
                  <FontAwesomeIcon icon={faStop} />
                </button>
              )}
            </div>

            {done && !running && timer === 0 && (
              <span className="text-[8px] text-emerald-700 font-mono font-black bg-emerald-100 px-1.5 flex-shrink-0 rounded">
                ✓{fmtDone(done)}
              </span>
            )}
          </div>
        </div>

        {/* SYNC INDICATOR — desktop only */}
        <div className="hidden lg:flex items-center flex-shrink-0 px-2">
          <SyncIndicator syncState={syncState} syncMessage={syncMessage} isOnline={isOnline} />
        </div>

        {/* SYNC BARS — xl only */}
        <div className="hidden xl:flex items-center gap-3 px-3 flex-shrink-0" style={{ borderLeft: '1px solid rgba(180,160,130,0.3)' }}>
          <SyncBar label="Hoy" pct={dailyProgress} color="#16a34a" />
          <SyncBar label="Global" pct={globalProgress} color="#0891b2" />
        </div>

        {/* SAVE */}
        <button onClick={onSave} disabled={isSaving}
          className="flex items-center gap-1.5 px-3 h-[34px] self-center border-none cursor-pointer font-black text-[10px] tracking-[2px] font-mono uppercase transition-all flex-shrink-0 disabled:opacity-50 rounded-lg clay-btn"
          style={{
            background: saveStatus === 'success' ? '#16a34a' : saveStatus === 'error' ? '#d30000' : '#92400e',
            color: '#fff',
            boxShadow: saveStatus ? 'none' : '0 2px 8px rgba(146,64,14,0.3)',
          }}>
          {isSaving ? <FontAwesomeIcon icon={faSpinner} spin />
            : saveStatus === 'success' ? <FontAwesomeIcon icon={faCheck} />
            : saveStatus === 'error' ? <FontAwesomeIcon icon={faXmark} />
            : <FontAwesomeIcon icon={faFloppyDisk} />}
          <span className="hidden sm:inline">
            {isSaving ? 'SYNC' : saveStatus === 'success' ? 'OK!' : saveStatus === 'error' ? 'ERR' : 'SAVE'}
          </span>
        </button>

        {/* PROFILE */}
        <div className="flex items-center gap-1.5 pl-2 flex-shrink-0" style={{ borderLeft: '1px solid rgba(180,160,130,0.3)' }}>
          <div className="hidden md:flex flex-col items-end">
            <span className="text-stone-700 text-[9px] font-black tracking-[1px] font-mono">
              {(user?.username || 'PILOTO').toUpperCase()}
            </span>
            <button onClick={handleLogout}
              className="text-stone-400 text-[8px] tracking-[1px] font-mono bg-transparent border-none cursor-pointer uppercase flex items-center gap-1 hover:text-red-500 transition-colors">
              <FontAwesomeIcon icon={faRightFromBracket} />logout
            </button>
          </div>
          <div className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center font-black text-sm flex-shrink-0"
            style={{ border: '2px solid #92400e', background: '#f4efe6', color: '#92400e' }}>
            {user?.avatar
              ? <img src={pb.files.getUrl(user, user.avatar)} className="w-full h-full object-cover" alt="" />
              : (user?.username || 'P').charAt(0).toUpperCase()}
          </div>
          <button onClick={handleLogout}
            className="md:hidden text-stone-400 bg-transparent border-none cursor-pointer text-sm">
            <FontAwesomeIcon icon={faRightFromBracket} />
          </button>
        </div>
      </div>

      {/* ═══ ROW 2 — MOBILE: Tabs + Sync Bars ═══ */}
      <div className="md:hidden flex items-stretch" style={{ borderTop: '1px solid rgba(180,160,130,0.2)' }}>
        <div className="flex items-stretch flex-1 h-[38px]">
          {tabs.map(t => (
            <NavBtn key={t.id} id={t.id} icon={t.icon} label={t.labelShort} color={t.color}
              activeTab={activeTab} onClick={setActiveTab} />
          ))}
        </div>
        <div className="flex items-center gap-2 px-2 flex-shrink-0">
          <SyncBar label="Hoy" pct={dailyProgress} color="#16a34a" />
          <SyncBar label="Glob" pct={globalProgress} color="#0891b2" />
        </div>
      </div>

      {/* ═══ ROW 3 — MOBILE: Sync indicator (only when active) ═══ */}
      {syncState !== 'idle' && (
        <div className="lg:hidden flex justify-center py-1" style={{ borderTop: '1px solid rgba(180,160,130,0.2)' }}>
          <SyncIndicator syncState={syncState} syncMessage={syncMessage} isOnline={isOnline} />
        </div>
      )}

    </nav>
  );
};

export default Navbar;
