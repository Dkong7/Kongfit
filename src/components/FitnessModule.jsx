import { useState, useMemo, useEffect } from 'react';
import { pb, pbBank } from '../lib/pocketbase';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faDumbbell, faXmark, faPlay, faWeightScale, faHeartPulse,
  faBrain, faChartLine, faShieldHalved, faPersonSwimming,
  faHandFist, faUserNinja, faBoltLightning, faPaw, faPersonPraying,
  faSnowflake, faChildReaching, faGlassWater, faMinus, faRotateRight
} from '@fortawesome/free-solid-svg-icons';
import {
  GiMuscleUp, GiBiceps, GiAbdominalArmor, GiVitruvianMan,
  GiMuscularTorso, GiShoulderArmor, GiHighKick, GiArmoredPants,
  GiWaterDrop, GiMeditation
} from 'react-icons/gi';
import { ExerciseCard } from './ExerciseCard';

const C = { p:'#5e227f', g:'#39ff14', cream:'#f4efe6', dark:'#1a0a2e' };

const categories = [
  'Acro','Artes Marciales','boxeo','brazo / hombro','calistenia','coreAbs',
  'datos','defensaPersonal','escapula','espalda','Flex','Full Body',
  'Handstand','Kegel','Kick','Lazo / Cardio','Natación','pecho','pierna',
  'posturas','primal','superhumans','yoga'
];

const categoryGroups = {
  cardio:    ['Lazo / Cardio','Full Body','Natación','Artes Marciales','boxeo','defensaPersonal','Kick','primal'],
  fuerza:    ['brazo / hombro','pecho','pierna','Kegel','espalda','coreAbs','escapula','superhumans'],
  calistenia:['calistenia','Flex','yoga','Handstand','Acro','posturas'],
  mind:      ['datos']
};

const getCategoryIcon = (cat) => {
  const s = { fontSize:'18px' };
  switch(cat) {
    case 'Acro':           return <FontAwesomeIcon icon={faChildReaching} style={s} />;
    case 'Artes Marciales':return <FontAwesomeIcon icon={faUserNinja} style={s} />;
    case 'boxeo':          return <FontAwesomeIcon icon={faHandFist} style={s} />;
    case 'brazo / hombro': return <GiBiceps style={s} />;
    case 'calistenia':     return <GiMuscleUp style={s} />;
    case 'coreAbs':        return <GiAbdominalArmor style={s} />;
    case 'datos':          return <FontAwesomeIcon icon={faChartLine} style={s} />;
    case 'defensaPersonal':return <FontAwesomeIcon icon={faShieldHalved} style={s} />;
    case 'escapula':       return <GiShoulderArmor style={s} />;
    case 'espalda':        return <GiMuscularTorso style={s} />;
    case 'Flex':           return <GiMeditation style={s} />;
    case 'Full Body':      return <GiVitruvianMan style={s} />;
    case 'Handstand':      return <FontAwesomeIcon icon={faChildReaching} style={{...s,transform:'rotate(180deg)'}} />;
    case 'Kegel':          return <GiWaterDrop style={s} />;
    case 'Kick':           return <GiHighKick style={s} />;
    case 'Lazo / Cardio':  return <FontAwesomeIcon icon={faHeartPulse} style={s} />;
    case 'Natación':       return <FontAwesomeIcon icon={faPersonSwimming} style={s} />;
    case 'pecho':          return <GiMuscularTorso style={s} />;
    case 'pierna':         return <GiArmoredPants style={s} />;
    case 'posturas':       return <FontAwesomeIcon icon={faPersonPraying} style={s} />;
    case 'primal':         return <FontAwesomeIcon icon={faPaw} style={s} />;
    case 'superhumans':    return <FontAwesomeIcon icon={faBoltLightning} style={s} />;
    case 'yoga':           return <GiMeditation style={s} />;
    default:               return <FontAwesomeIcon icon={faDumbbell} style={s} />;
  }
};

const DISCS = [
  { id:'cardio',    icon:faHeartPulse,    label:'Cardio'     },
  { id:'fuerza',    icon:faDumbbell,      label:'Fuerza'     },
  { id:'calistenia',icon:faChildReaching, label:'Calistenia' },
  { id:'mind',      icon:faBrain,         label:'Mind'       },
];

export default function FitnessModule({ data, update, prevLogs }) {
  const tData = data?.training || {};
  const mData = data?.metrics  || {};
  const activeTargets   = Array.isArray(tData.target)    ? tData.target    : [];
  const activeExercises = Array.isArray(tData.exercises) ? tData.exercises : [];
  const activeFavorites = Array.isArray(tData.favorites) ? tData.favorites : [];
  const disciplines     = tData.disciplines || { cardio:false, fuerza:false, calistenia:false, mind:false };

  const [activeModal,  setActiveModal]  = useState(null);
  const [exerciseDB,   setExerciseDB]   = useState({});
  const [loading,      setLoading]      = useState(false);
  const [editingId,    setEditingId]    = useState(null);
  const [editState,    setEditState]    = useState({ name:'', difficulty:1 });
  const [isUpdating,   setIsUpdating]   = useState(false);
  const [activeFilter, setActiveFilter] = useState(null);

  const user = pb.authStore.model;
  const pct  = Math.min(activeExercises.length * 10, 100);

  const loadExercises = async () => {
    setLoading(true);
    try {
      const records = await pbBank.collection('exercise_bank').getFullList({ requestKey: null });
      const grouped = {};
      records.forEach(r => {
        const key = r.category?.trim() || 'Sin Categoría';
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push({ id:r.id, name:r.name, driveId:r.driveId, difficulty:r.difficulty||1 });
      });
      setExerciseDB(grouped);
    } catch(e) { console.error('ExerciseDB error:', e); }
    setLoading(false);
  };

  useEffect(() => { loadExercises(); }, []);

  const { usageCounts, globalFavorites } = useMemo(() => {
    const counts = {};
    const favs = new Set(activeFavorites);
    (prevLogs||[]).forEach(log => {
      const t = log.data?.training || log.training_data || {};
      if (Array.isArray(t.exercises)) t.exercises.forEach(ex => { counts[ex.driveId] = (counts[ex.driveId]||0)+1; });
      if (Array.isArray(t.favorites)) t.favorites.forEach(f => favs.add(f));
    });
    return { usageCounts:counts, globalFavorites:Array.from(favs) };
  }, [prevLogs, activeFavorites]);

  const activeDisciplines = Object.keys(disciplines).filter(d => disciplines[d]);
  const displayed = activeFilter
    ? categories.filter(c => categoryGroups[activeFilter]?.includes(c))
    : activeDisciplines.length > 0
    ? categories.filter(c => activeDisciplines.some(d => categoryGroups[d]?.includes(c)))
    : categories;

  const handleDisc   = disc => update('training', { ...tData, disciplines:{ ...disciplines, [disc]:!disciplines[disc] } });
  const toggleTarget = cat  => { setActiveModal(cat); if (!activeTargets.includes(cat)) update('training', { ...tData, target:[...activeTargets, cat] }); };
  const removeExercise = id => update('training', { ...tData, exercises: activeExercises.filter(e => e.driveId!==id) });
  const updateStat = (id,f,v) => update('training', { ...tData, exercises: activeExercises.map(ex => ex.driveId===id ? {...ex,[f]:v} : ex) });

  const handleSaveEdit = async (e, id) => {
    e.stopPropagation(); setIsUpdating(true);
    try { await pbBank.collection('exercise_bank').update(id, editState); await loadExercises(); setEditingId(null); }
    catch(err) { console.error(err); }
    setIsUpdating(false);
  };

  return (
    <div className="flex flex-col relative mb-8"
      style={{ background:C.cream, border:`2px solid ${C.p}`, boxShadow:`0 4px 24px rgba(94,34,127,0.15)` }}>

      {/* Franja superior */}
      <div className="h-2 w-full flex-shrink-0"
        style={{ background:`repeating-linear-gradient(-45deg,${C.p} 0,${C.p} 8px,${C.g} 8px,${C.g} 16px)` }} />

      <div className="p-4 md:p-6 flex flex-col gap-5">

        {/* ── HEADER ── */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
          style={{ borderBottom:`2px solid ${C.g}`, paddingBottom:'16px' }}>

          {/* Título + usuario */}
          <div>
            <h2 className="font-black tracking-[0.25em] uppercase flex items-center gap-2"
              style={{ color:C.p, fontSize:'clamp(18px,4vw,28px)', fontFamily:'monospace' }}>
              KONGFIT <span style={{ color:C.g }}>///</span> ENTRENAMIENTO
            </h2>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="text-[10px] font-black px-2 py-1 uppercase tracking-widest"
                style={{ background:C.p, color:C.g }}>
                {(user?.username||'PILOTO').toUpperCase()}
              </span>
              <span className="text-[10px] font-black px-2 py-1 uppercase tracking-widest"
                style={{ background:C.g, color:'#000' }}>
                SYNC {pct}%
              </span>
            </div>
          </div>

          {/* Métricas — exactamente 3: Ducha Fría / Agua / Peso */}
          <div className="flex flex-wrap gap-3 items-end">

            {/* Ducha Fría */}
            <div className="flex flex-col items-center gap-1">
              <span style={{ fontSize:'9px', fontWeight:900, color:'#5b8dd9', letterSpacing:'1.5px', textTransform:'uppercase', fontFamily:'monospace' }}>Ducha Fría</span>
              <div className="flex overflow-hidden" style={{ border:'2px solid #5b8dd9' }}>
                <div className="px-2 py-2 flex items-center" style={{ background:'#5b8dd9', color:'#fff' }}>
                  <FontAwesomeIcon icon={faSnowflake} />
                </div>
                <input type="text" placeholder="0:00"
                  className="w-14 text-center font-black outline-none bg-transparent text-sm"
                  style={{ color:C.dark }}
                  value={mData.coldWater||''}
                  onChange={e => update('metrics', {...mData, coldWater:e.target.value})} />
                <div className="px-1 flex items-center text-[8px] font-black" style={{ color:'#5b8dd9' }}>min</div>
              </div>
            </div>

            {/* Agua */}
            <div className="flex flex-col items-center gap-1">
              <span style={{ fontSize:'9px', fontWeight:900, color:'#2196f3', letterSpacing:'1.5px', textTransform:'uppercase', fontFamily:'monospace' }}>Agua</span>
              <div className="flex overflow-hidden items-stretch" style={{ border:'2px solid #2196f3' }}>
                <button onClick={() => update('metrics', {...mData, water:(parseInt(mData.water||0))+1})}
                  className="px-2 flex items-center gap-1 font-black text-[10px]"
                  style={{ background:'#2196f3', color:'#fff', cursor:'pointer' }}>
                  <FontAwesomeIcon icon={faGlassWater} /><span>+1</span>
                </button>
                <div className="w-8 flex items-center justify-center font-black"
                  style={{ color:'#2196f3', background:C.cream }}>{mData.water||0}</div>
                <button onClick={() => update('metrics', {...mData, water:Math.max(0,(parseInt(mData.water||0))-1)})}
                  className="px-2 flex items-center"
                  style={{ color:'#2196f3', cursor:'pointer' }}>
                  <FontAwesomeIcon icon={faMinus} className="text-[10px]" />
                </button>
              </div>
            </div>

            {/* Peso */}
            <div className="flex flex-col items-center gap-1">
              <span style={{ fontSize:'9px', fontWeight:900, color:C.p, letterSpacing:'1.5px', textTransform:'uppercase', fontFamily:'monospace' }}>Peso</span>
              <div className="flex overflow-hidden" style={{ border:`2px solid ${C.p}` }}>
                <div className="px-2 py-2 flex items-center" style={{ background:C.p, color:C.g }}>
                  <FontAwesomeIcon icon={faWeightScale} />
                </div>
                <input type="number" placeholder="0.0"
                  className="w-14 text-center font-black outline-none bg-transparent text-sm"
                  style={{ color:C.dark }}
                  value={mData.weight||''}
                  onChange={e => update('metrics', {...mData, weight:e.target.value})} />
                <div className="px-1 flex items-center text-[8px] font-black uppercase" style={{ color:C.p }}>kg</div>
              </div>
            </div>

          </div>
        </div>

        {/* Barra sync */}
        <div className="h-1.5 overflow-hidden w-full"
          style={{ background:`${C.p}22`, border:`1px solid ${C.p}44` }}>
          <div className="h-full transition-all duration-700"
            style={{ width:`${pct}%`, background:`linear-gradient(90deg,${C.p},${C.g})`, boxShadow:`0 0 8px ${C.g}` }} />
        </div>

        {/* ── DISCIPLINAS ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {DISCS.map(d => (
            <button key={d.id} onClick={() => handleDisc(d.id)}
              className="flex flex-col items-center justify-center py-3 gap-1.5 border-2 font-black text-[10px] uppercase tracking-wider transition-all"
              style={disciplines[d.id]
                ? { background:C.p, color:C.g, borderColor:C.g, boxShadow:`0 0 12px rgba(57,255,20,0.25)`, cursor:'pointer' }
                : { background:`rgba(94,34,127,0.06)`, color:C.p, borderColor:`${C.p}55`, cursor:'pointer' }}>
              <FontAwesomeIcon icon={d.icon} style={{ fontSize:'20px' }} />
              {d.label}
            </button>
          ))}
        </div>

        {/* ── DIVISOR ── */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px" style={{ background:`${C.p}44` }} />
          <span className="text-[8px] font-black tracking-[3px] uppercase" style={{ color:C.p }}>ESPECIALIZACIÓN</span>
          {activeFilter && (
            <button onClick={() => setActiveFilter(null)}
              className="text-[9px] font-black uppercase tracking-widest px-3 py-1 flex items-center gap-1"
              style={{ background:C.p, color:C.g, cursor:'pointer' }}>
              <FontAwesomeIcon icon={faRotateRight} className="text-[9px]" /> Reset
            </button>
          )}
          <div className="flex-1 h-px" style={{ background:`${C.p}44` }} />
        </div>

        {/* ── GRID CATEGORÍAS ── */}
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-1.5">
          {displayed.map(cat => {
            const active = activeTargets.includes(cat);
            return (
              <button key={cat} onClick={() => toggleTarget(cat)}
                className="flex flex-col items-center justify-center gap-1 py-2 px-0.5 border-2 transition-all"
                style={active
                  ? { background:C.p, color:C.g, borderColor:C.g, boxShadow:`0 0 8px rgba(57,255,20,0.2)`, cursor:'pointer' }
                  : { background:`rgba(94,34,127,0.04)`, color:C.p, borderColor:`${C.p}33`, cursor:'pointer' }}>
                {getCategoryIcon(cat)}
                <span style={{ fontSize:'7px', fontWeight:900, letterSpacing:'0.5px', textTransform:'uppercase', textAlign:'center', lineHeight:1.2, wordBreak:'break-word', padding:'0 2px' }}>
                  {cat.length > 9 ? cat.slice(0,8)+'..' : cat}
                </span>
              </button>
            );
          })}
        </div>

        {/* ── EJERCICIOS ACTIVOS ── */}
        {activeExercises.length > 0 && (
          <div style={{ border:`2px solid ${C.p}`, overflow:'hidden' }}>
            <div className="flex items-center gap-2 px-4 py-2"
              style={{ background:C.p, borderBottom:`2px solid ${C.g}` }}>
              <FontAwesomeIcon icon={faPlay} style={{ color:C.g }} className="animate-pulse text-sm" />
              <span className="font-black uppercase tracking-widest text-[11px]" style={{ color:C.g }}>
                EN EJECUCIÓN — {activeExercises.length} ejercicios
              </span>
            </div>
            <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-3" style={{ background:`${C.p}08` }}>
              {activeExercises.map(ex => (
                <div key={ex.driveId} style={{ border:`2px solid ${C.p}`, background:C.cream, overflow:'hidden' }}>
                  <div className="relative" style={{ aspectRatio:'16/9', background:C.dark }}>
                    <button onClick={() => removeExercise(ex.driveId)}
                      className="absolute top-2 right-2 z-30 w-6 h-6 flex items-center justify-center text-[10px]"
                      style={{ background:'#d30000', color:'#fff', border:'1px solid #ffb700', cursor:'pointer' }}>
                      <FontAwesomeIcon icon={faXmark} />
                    </button>
                    <div className="absolute top-2 left-2 z-20 px-2 py-0.5 text-[9px] font-black uppercase truncate max-w-[65%]"
                      style={{ background:`${C.dark}ee`, color:C.g, border:`1px solid ${C.g}` }}>
                      {ex.name}
                    </div>
                    <iframe src={`https://drive.google.com/file/d/${ex.driveId}/preview`}
                      className="absolute inset-0 w-full h-full border-0 z-10" allow="autoplay" />
                  </div>
                  <div className="grid grid-cols-3" style={{ borderTop:`1px solid ${C.p}33` }}>
                    {['series','reps','weight'].map((f,i) => (
                      <div key={f} className="flex flex-col items-center py-2"
                        style={{ borderRight: i<2 ? `1px solid ${C.p}22` : 'none' }}>
                        <span className="text-[8px] font-black uppercase tracking-widest mb-0.5" style={{ color:C.p }}>{f}</span>
                        <input type="number" min="0" step="0.5" value={ex[f]||''} placeholder="0"
                          onChange={e => updateStat(ex.driveId, f, e.target.value)}
                          className="w-full text-center font-black text-base outline-none bg-transparent"
                          style={{ color:C.dark }} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Franja inferior */}
      <div className="h-2 w-full flex-shrink-0"
        style={{ background:`repeating-linear-gradient(-45deg,${C.p} 0,${C.p} 8px,${C.g} 8px,${C.g} 16px)` }} />

      {/* ── MODAL ── */}
      {activeModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
          style={{ background:'rgba(10,7,21,0.92)', backdropFilter:'blur(4px)' }}
          onClick={() => { setActiveModal(null); setEditingId(null); }}>
          <div className="w-full max-w-5xl flex flex-col overflow-hidden"
            style={{ background:C.cream, border:`2px solid ${C.p}`, maxHeight:'90vh' }}
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3"
              style={{ background:C.p, borderBottom:`2px solid ${C.g}` }}>
              <h3 className="font-black uppercase tracking-widest flex items-center gap-2 text-sm" style={{ color:C.g }}>
                {getCategoryIcon(activeModal)} {activeModal}
                {loading && <span className="text-[10px] animate-pulse ml-2">CARGANDO...</span>}
              </h3>
              <button onClick={() => { setActiveModal(null); setEditingId(null); }}
                style={{ color:'#ff4444', fontSize:'20px', cursor:'pointer', background:'transparent', border:'none' }}>
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>
            <div className="overflow-y-auto p-4" style={{ background:C.cream }}>
              {loading ? (
                <div className="text-center py-20 font-black uppercase tracking-widest animate-pulse" style={{ color:C.p }}>
                  CONECTANDO AL BANCO...
                </div>
              ) : !exerciseDB[activeModal]?.length ? (
                <div className="text-center py-20 font-black uppercase tracking-widest" style={{ color:`${C.p}88` }}>
                  {Object.keys(exerciseDB).length === 0 ? '❌ Sin conexión al banco de ejercicios' : `Sin ejercicios en "${activeModal}"`}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {exerciseDB[activeModal].map(ex => (
                    <ExerciseCard
                      key={ex.id} ex={ex} isUpdating={isUpdating}
                      isFav={globalFavorites.includes(ex.driveId)||activeFavorites.includes(ex.driveId)}
                      uses={usageCounts[ex.driveId]||0}
                      isSelected={activeExercises.some(e => e.driveId===ex.driveId)}
                      isEditing={editingId===ex.id}
                      editState={editState} setEditState={setEditState}
                      onToggleFavorite={e => {
                        e.stopPropagation();
                        const newFavs = activeFavorites.includes(ex.driveId)
                          ? activeFavorites.filter(id => id!==ex.driveId)
                          : [...activeFavorites, ex.driveId];
                        update('training', { ...tData, favorites:newFavs });
                      }}
                      onAddExercise={() => {
                        if (!activeExercises.find(e => e.driveId===ex.driveId))
                          update('training', { ...tData, exercises:[...activeExercises, {...ex, series:'', reps:'', weight:''}] });
                        setActiveModal(null);
                      }}
                      onStartEdit={e => { e.stopPropagation(); setEditingId(ex.id); setEditState({name:ex.name, difficulty:ex.difficulty}); }}
                      onSaveEdit={e => handleSaveEdit(e, ex.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}