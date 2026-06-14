import { useState, useEffect } from 'react';
import { pb } from '../lib/pocketbase';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTrophy, faDumbbell, faFireFlameCurved, faMedal,
  faSpinner, faRotateRight, faBolt, faChartLine,
  faRankingStar, faUsers
} from '@fortawesome/free-solid-svg-icons';

const MUSCLE_KEYWORDS = {
  pecho: ['press','pecho','bench','fly','push','empuje'],
  espalda: ['pull','remo','dominada','chin','lat','espalda','row'],
  piernas: ['squat','sentadilla','leg','peso muerto','hip','glute','pierna'],
  hombros: ['hombro','press militar','lateral','deltoid','shoulder'],
  brazos: ['curl','tricep','bicep','brazo','dips','extension'],
  core: ['core','abdomen','plancha','crunch','plank','abs'],
  cardio: ['cardio','correr','bicicleta','saltar','hiit','run','lazo'],
  calistenia: ['calistenia','pull-up','push-up','dip','muscle','cali'],
};

function analyzeUserLogs(logs) {
  let totalEx = 0, totalKcal = 0, daysActive = 0, streak = 0, maxStreak = 0;
  const muscleHits = {};
  Object.keys(MUSCLE_KEYWORDS).forEach(k => { muscleHits[k] = 0; });

  const sorted = [...logs].sort((a, b) => a.date?.localeCompare(b.date));
  let prevDate = null;
  let currentStreak = 0;

  sorted.forEach(log => {
    const t = log.data?.training || {};
    const n = log.data?.nutrition || {};
    const exercises = t.exercises || [];
    const exCount = exercises.length;

    if (exCount > 0) {
      daysActive++;
      const logDate = new Date(log.date);
      if (prevDate) {
        const diff = Math.round((logDate - prevDate) / 86400000);
        if (diff === 1) { currentStreak++; }
        else { currentStreak = 1; }
      } else { currentStreak = 1; }
      maxStreak = Math.max(maxStreak, currentStreak);
      prevDate = logDate;
    }

    totalEx += exCount;
    exercises.forEach(ex => {
      const name = (ex.name || '').toLowerCase();
      Object.entries(MUSCLE_KEYWORDS).forEach(([group, kws]) => {
        if (kws.some(kw => name.includes(kw))) muscleHits[group]++;
      });
    });

    const getKcal = arr => Array.isArray(arr) ? arr.reduce((a, c) => a + (c.kcal || 0), 0) : 0;
    totalKcal += getKcal(n.breakfast) + getKcal(n.lunch) + getKcal(n.dinner) + getKcal(n.snacks);
  });

  // Check if today continues the streak
  const today = new Date().toISOString().split('T')[0];
  if (prevDate) {
    const diff = Math.round((new Date(today) - prevDate) / 86400000);
    streak = diff <= 1 ? currentStreak : 0;
  }

  const topMuscle = Object.entries(muscleHits).sort((a, b) => b[1] - a[1])[0];

  return {
    totalEx, totalKcal, daysActive, streak, maxStreak,
    muscleHits,
    topMuscle: topMuscle ? topMuscle[0] : 'ninguno',
    avgExPerDay: daysActive > 0 ? Math.round(totalEx / daysActive * 10) / 10 : 0,
    totalDays: logs.length,
  };
}

function getRank(totalEx) {
  if (totalEx >= 500) return { title: 'LEGENDARIO', color: '#d97706', icon: '👑' };
  if (totalEx >= 200) return { title: 'ELITE', color: '#7c3aed', icon: '💎' };
  if (totalEx >= 100) return { title: 'VETERANO', color: '#0891b2', icon: '🔥' };
  if (totalEx >= 50) return { title: 'GUERRERO', color: '#16a34a', icon: '⚔️' };
  if (totalEx >= 20) return { title: 'APRENDIZ', color: '#ea580c', icon: '🥊' };
  return { title: 'NOVATO', color: '#78716c', icon: '🌱' };
}

function MiniRadar({ muscleHits, color }) {
  const groups = Object.entries(muscleHits);
  const max = Math.max(...groups.map(g => g[1]), 1);
  const cx = 60, cy = 60, r = 45, n = groups.length;
  const points = groups.map(([, v], i) => {
    const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
    const pct = v / max;
    return { x: cx + r * pct * Math.cos(angle), y: cy + r * pct * Math.sin(angle) };
  });
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + 'Z';
  const grid = [0.5, 1].map(pct => {
    const pts = groups.map((_, i) => {
      const a = (i / n) * 2 * Math.PI - Math.PI / 2;
      return `${cx + r * pct * Math.cos(a)},${cy + r * pct * Math.sin(a)}`;
    }).join(' ');
    return pts;
  });

  return (
    <svg viewBox="0 0 120 120" style={{ width: '100%', maxWidth: '100px' }}>
      {grid.map((pts, i) => <polygon key={i} points={pts} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="0.5" />)}
      <path d={path} fill={color + '25'} stroke={color} strokeWidth="1.5" />
    </svg>
  );
}

function UserCard({ user, stats, rank, position }) {
  const medals = ['🥇', '🥈', '🥉'];
  const medal = position < 3 ? medals[position] : `#${position + 1}`;

  return (
    <div className="flex items-center gap-4 p-4 rounded-xl transition-all hover:bg-white/30"
      style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.3)' }}>
      <div className="text-2xl font-black text-center min-w-[36px]">{medal}</div>
      <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center font-black text-sm flex-shrink-0"
        style={{ border: `2px solid ${rank.color}`, background: '#f4efe6', color: rank.color }}>
        {user.avatar
          ? <img src={pb.files.getUrl(user, user.avatar)} className="w-full h-full object-cover" alt="" />
          : (user.username || 'U').charAt(0).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-black text-sm text-stone-800 truncate">{user.username || 'Piloto'}</span>
          <span className="text-[9px] font-black px-2 py-0.5 rounded" style={{ background: rank.color + '18', color: rank.color, border: `1px solid ${rank.color}33` }}>
            {rank.icon} {rank.title}
          </span>
        </div>
        <div className="flex gap-3 mt-1 text-[9px] font-bold text-stone-500">
          <span><FontAwesomeIcon icon={faDumbbell} className="text-emerald-600" /> {stats.totalEx} ej</span>
          <span><FontAwesomeIcon icon={faBolt} className="text-amber-500" /> {stats.streak}d racha</span>
          <span><FontAwesomeIcon icon={faChartLine} className="text-blue-500" /> {stats.avgExPerDay}/día</span>
        </div>
      </div>
      <MiniRadar muscleHits={stats.muscleHits} color={rank.color} />
    </div>
  );
}

export default function SocialModule() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myStats, setMyStats] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const allUsers = await pb.collection('users').getFullList();
      const results = [];

      for (const user of allUsers) {
        try {
          const logs = await pb.collection('logs').getFullList({
            filter: `user="${user.id}"`,
            sort: '-date',
            requestKey: null,
          });
          const stats = analyzeUserLogs(logs);
          const rank = getRank(stats.totalEx);
          results.push({ user, stats, rank });
        } catch (e) {
          results.push({ user, stats: analyzeUserLogs([]), rank: getRank(0) });
        }
      }

      results.sort((a, b) => b.stats.totalEx - a.stats.totalEx);
      setUsers(results);

      const me = pb.authStore.model;
      if (me) {
        const myResult = results.find(r => r.user.id === me.id);
        if (myResult) setMyStats(myResult);
      }
    } catch (e) {
      console.error('Social load error:', e);
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const me = pb.authStore.model;
  const myRank = myStats ? myStats.rank : getRank(0);
  const myPosition = users.findIndex(u => u.user.id === me?.id);

  return (
    <div style={{ background: 'rgba(244,239,230,0.6)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.5)' }}
      className="rounded-2xl p-6 flex flex-col gap-5 relative overflow-hidden shadow-lg">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-stone-800 tracking-[0.2em] uppercase flex items-center gap-2">
            <FontAwesomeIcon icon={faRankingStar} className="text-amber-600" />
            LEADERBOARD
          </h2>
          <span className="text-[10px] font-bold text-stone-500 tracking-wider">KONGFIT /// RANKING GLOBAL</span>
        </div>
        <button onClick={loadData} className="text-stone-400 hover:text-stone-700 transition-colors p-2 bg-transparent border-none cursor-pointer">
          <FontAwesomeIcon icon={faRotateRight} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* My Stats Banner */}
      {myStats && (
        <div className="rounded-xl p-4 flex items-center gap-4"
          style={{ background: myRank.color + '10', border: `2px solid ${myRank.color}33`, backdropFilter: 'blur(8px)' }}>
          <div className="text-4xl">{myRank.icon}</div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-black text-lg" style={{ color: myRank.color }}>{myRank.title}</span>
              <span className="text-[10px] text-stone-500 font-bold">#{myPosition + 1} de {users.length}</span>
            </div>
            <div className="grid grid-cols-4 gap-3 mt-2">
              {[
                { label: 'EJERCICIOS', value: myStats.stats.totalEx, icon: faDumbbell, color: '#16a34a' },
                { label: 'RACHA', value: myStats.stats.streak + 'd', icon: faBolt, color: '#d97706' },
                { label: 'MAX RACHA', value: myStats.stats.maxStreak + 'd', icon: faFireFlameCurved, color: '#dc2626' },
                { label: 'DÍAS ACTIVO', value: myStats.stats.daysActive, icon: faMedal, color: '#7c3aed' },
              ].map(s => (
                <div key={s.label} className="text-center">
                  <FontAwesomeIcon icon={s.icon} style={{ color: s.color }} className="text-sm" />
                  <div className="text-lg font-black text-stone-800">{s.value}</div>
                  <div className="text-[7px] font-bold text-stone-400 uppercase tracking-wider">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
          <MiniRadar muscleHits={myStats.stats.muscleHits} color={myRank.color} />
        </div>
      )}

      {/* Leaderboard */}
      {loading ? (
        <div className="flex items-center justify-center py-12 gap-3 text-stone-400">
          <FontAwesomeIcon icon={faSpinner} spin />
          <span className="text-xs font-bold uppercase tracking-wider">Cargando pilotos...</span>
        </div>
      ) : users.length === 0 ? (
        <div className="flex items-center justify-center py-12 gap-3 text-stone-400">
          <FontAwesomeIcon icon={faUsers} />
          <span className="text-xs font-bold uppercase tracking-wider">Sin pilotos registrados</span>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {users.map((u, i) => (
            <UserCard key={u.user.id} user={u.user} stats={u.stats} rank={u.rank} position={i} />
          ))}
        </div>
      )}

      {/* Rank Legend */}
      <div className="flex flex-wrap gap-2 justify-center pt-2 border-t border-stone-200/30">
        {[
          { title: 'NOVATO', min: '0', icon: '🌱', color: '#78716c' },
          { title: 'APRENDIZ', min: '20', icon: '🥊', color: '#ea580c' },
          { title: 'GUERRERO', min: '50', icon: '⚔️', color: '#16a34a' },
          { title: 'VETERANO', min: '100', icon: '🔥', color: '#0891b2' },
          { title: 'ELITE', min: '200', icon: '💎', color: '#7c3aed' },
          { title: 'LEGENDARIO', min: '500', icon: '👑', color: '#d97706' },
        ].map(r => (
          <span key={r.title} className="text-[8px] font-black px-2 py-1 rounded"
            style={{ background: r.color + '10', color: r.color, border: `1px solid ${r.color}22` }}>
            {r.icon} {r.title} ({r.min}+)
          </span>
        ))}
      </div>
    </div>
  );
}
