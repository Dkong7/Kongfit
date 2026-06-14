import React, { useState, useEffect } from 'react';
import { Chart } from 'react-google-charts';
import { pb } from '../lib/pocketbase';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDroplet, faWeightScale, faFireFlameCurved, faServer, faDumbbell, faSnowflake, faStopwatch } from '@fortawesome/free-solid-svg-icons';

const ewsStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Roboto+Condensed:wght@400;600;700&display=swap');
  .ews-root { font-family: 'Roboto Condensed', Arial, sans-serif; }
  @keyframes blink { 0%,100% { opacity:0.4; } 50% { opacity:1; } }
  @keyframes fadeInUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:none; } }
  .ews-blink { animation: blink 1.4s ease-in-out infinite; }
  .ews-fadein { animation: fadeInUp 0.4s ease both; }
  .ews-label { font-family:'Roboto Condensed',sans-serif; letter-spacing:2px; text-transform:uppercase; }
  .ews-card { background:rgba(255,255,255,0.45); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.5); position:relative; overflow:hidden; border-radius:16px; box-shadow:0 4px 20px rgba(120,100,70,0.1); }
`;

const chartOpts = (color) => ({
  backgroundColor:'transparent',
  textStyle:{color:'#8b7d6b',fontName:'Roboto Condensed'},
  hAxis:{textStyle:{color:'#a09080'},gridlines:{color:'rgba(0,0,0,0.05)'},baselineColor:'#ccc'},
  vAxis:{textStyle:{color:'#a09080'},gridlines:{color:'rgba(0,0,0,0.04)',count:4},baselineColor:'#ccc'},
  legend:{position:'none'},
  chartArea:{width:'82%',height:'72%'},
  lineWidth:2, pointSize:4, colors:[color], areaOpacity:0.12,
});

const CardHeader = ({title,icon,color,extra}) => (
  <div className="flex items-center gap-3 px-4 py-2 border-b rounded-t-2xl" style={{background:`${color}10`,borderColor:`${color}25`}}>
    <FontAwesomeIcon icon={icon} style={{color}} className="text-sm"/>
    <span className="ews-label text-sm font-black tracking-widest flex-1" style={{color}}>{title}</span>
    {extra && <span className="text-[10px] font-black ews-blink" style={{color}}>{extra}</span>}
  </div>
);

const MUSCLE_GROUPS = [
  {key:'pecho',label:'Pecho',color:'#dc2626',icon:'🫁',keywords:['press','pecho','bench','fly','push','empuje']},
  {key:'espalda',label:'Espalda',color:'#ea580c',icon:'🔙',keywords:['pull','remo','dominada','chin','lat','espalda','row','jala']},
  {key:'piernas',label:'Piernas',color:'#16a34a',icon:'🦵',keywords:['squat','sentadilla','leg','peso muerto','hip','glute','pierna','zancada']},
  {key:'hombros',label:'Hombros',color:'#0891b2',icon:'🦴',keywords:['hombro','press militar','lateral','deltoid','shoulder','escapula']},
  {key:'brazos',label:'Brazos',color:'#d97706',icon:'💪',keywords:['curl','tricep','bicep','brazo','dips','extension','wrist']},
  {key:'core',label:'Core/Abs',color:'#7c3aed',icon:'⚡',keywords:['core','abdomen','plancha','crunch','plank','abs','oblicuo']},
  {key:'cardio',label:'Cardio',color:'#db2777',icon:'❤️',keywords:['cardio','correr','bicicleta','saltar','hiit','run','lazo','natacion']},
  {key:'calistenia',label:'Calistenia',color:'#059669',icon:'🤸',keywords:['calistenia','pull-up','push-up','dip','muscle','cali','handstand','acro','flex']},
];

function analyzeExercises(logs, getT) {
  const counts={},history={},details={};
  MUSCLE_GROUPS.forEach(g=>{counts[g.key]=0;history[g.key]=[];details[g.key]=[];});
  logs.forEach(log=>{
    const exercises=getT(log).exercises||[];
    const date=log.date;
    MUSCLE_GROUPS.forEach(g=>{
      const found=exercises.filter(ex=>g.keywords.some(kw=>(ex.name||'').toLowerCase().includes(kw)));
      if(found.length>0){
        counts[g.key]+=found.length;history[g.key].push(date);
        found.forEach(ex=>{
          const existing=details[g.key].find(d=>d.name===ex.name);
          if(existing){existing.count++;if(ex.weight)existing.maxWeight=Math.max(existing.maxWeight||0,parseFloat(ex.weight)||0);}
          else details[g.key].push({name:ex.name,count:1,maxWeight:parseFloat(ex.weight)||0});
        });
      }
    });
  });
  return {counts,history,details};
}

function MuscleRadarChart({counts}) {
  const max=Math.max(...Object.values(counts),1);
  const cx=150,cy=150,r=110,n=MUSCLE_GROUPS.length;
  const points=MUSCLE_GROUPS.map((g,i)=>{
    const angle=(i/n)*2*Math.PI-Math.PI/2;
    const pct=counts[g.key]/max;
    return {x:cx+r*pct*Math.cos(angle),y:cy+r*pct*Math.sin(angle),lx:cx+(r+28)*Math.cos(angle),ly:cy+(r+28)*Math.sin(angle),color:g.color,count:counts[g.key],icon:g.icon};
  });
  const gridLines=[0.25,0.5,0.75,1].map(pct=>{
    const pts=MUSCLE_GROUPS.map((_,i)=>{const a=(i/n)*2*Math.PI-Math.PI/2;return `${cx+r*pct*Math.cos(a)},${cy+r*pct*Math.sin(a)}`;});
    return pts.join(' ');
  });
  const dataPath=points.map((p,i)=>`${i===0?'M':'L'}${p.x},${p.y}`).join(' ')+'Z';

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="ews-label text-[11px] tracking-[3px] text-amber-700 text-center">/// RADAR DE GRUPOS MUSCULARES</div>
      <svg viewBox="0 0 300 300" style={{width:'100%',maxWidth:'380px',background:'rgba(250,246,239,0.8)',borderRadius:'16px',border:'1px solid rgba(0,0,0,0.06)'}}>
        {gridLines.map((pts,i)=><polygon key={i} points={pts} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="0.5"/>)}
        {MUSCLE_GROUPS.map((_,i)=>{const a=(i/n)*2*Math.PI-Math.PI/2;return <line key={i} x1={cx} y1={cy} x2={cx+r*Math.cos(a)} y2={cy+r*Math.sin(a)} stroke="rgba(0,0,0,0.05)" strokeWidth="0.5"/>;})
        }
        <path d={dataPath} fill="rgba(234,88,12,0.12)" stroke="#ea580c" strokeWidth="1.5"/>
        {points.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r="4" fill={p.color} stroke="#fff" strokeWidth="1.5"/>)}
        {points.map((p,i)=><text key={i} x={p.lx} y={p.ly} textAnchor="middle" dominantBaseline="middle" style={{fontSize:'9px',fill:p.color,fontFamily:'Roboto Condensed',fontWeight:700}}>{p.icon} {p.count}</text>)}
        <circle cx={cx} cy={cy} r="3" fill="#ea580c"/>
      </svg>
      <div className="grid grid-cols-4 gap-2 w-full max-w-[400px]">
        {MUSCLE_GROUPS.map(g=>(
          <div key={g.key} className="rounded-xl text-center p-2" style={{background:`${g.color}08`,border:`1px solid ${g.color}15`}}>
            <div className="text-base">{g.icon}</div>
            <div className="text-lg font-black" style={{color:g.color}}>{counts[g.key]}</div>
            <div className="text-[7px] text-stone-500 uppercase tracking-wider">{g.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MuscleStats({logs,getT}) {
  const {counts,history,details}=analyzeExercises(logs,getT);
  const maxCount=Math.max(...Object.values(counts),1);
  const totalEx=Object.values(counts).reduce((a,b)=>a+b,0);
  return (
    <div className="flex flex-col gap-3">
      <div className="ews-label text-[11px] tracking-[3px] text-amber-700">/// ANÁLISIS POR GRUPO — {logs.length} SESIONES</div>
      {MUSCLE_GROUPS.map(g=>{
        const count=counts[g.key],pct=Math.round((count/maxCount)*100);
        const freq=history[g.key].length;
        const lastDate=history[g.key][history[g.key].length-1];
        const daysSince=lastDate?Math.floor((new Date()-new Date(lastDate))/86400000):null;
        const topEx=[...(details[g.key]||[])].sort((a,b)=>b.count-a.count).slice(0,3);
        return (
          <div key={g.key} className="rounded-xl p-3 relative overflow-hidden" style={{background:'rgba(255,255,255,0.4)',backdropFilter:'blur(8px)',border:`1px solid ${g.color}15`}}>
            <div style={{position:'absolute',left:0,top:0,bottom:0,width:`${pct}%`,background:`${g.color}06`,transition:'width 1s'}}/>
            <div className="relative flex items-center gap-3">
              <span className="text-xl">{g.icon}</span>
              <div className="flex-1">
                <div className="flex justify-between items-center">
                  <span className="font-black text-sm uppercase tracking-wider text-stone-800">{g.label}</span>
                  <span className="text-xl font-black" style={{color:g.color}}>{count}</span>
                </div>
                <div className="h-1 rounded-full mt-1 overflow-hidden" style={{background:'rgba(0,0,0,0.06)'}}>
                  <div className="h-full rounded-full transition-all" style={{width:`${pct}%`,background:g.color}}/>
                </div>
                <div className="flex gap-3 mt-1.5 flex-wrap">
                  <span className="text-[9px] text-stone-500">📅 {freq} sesiones</span>
                  {daysSince!==null&&<span className="text-[9px]" style={{color:daysSince<3?'#16a34a':daysSince<7?'#d97706':'#dc2626'}}>⏱ {daysSince===0?'Hoy':daysSince===1?'Ayer':`Hace ${daysSince}d`}</span>}
                </div>
                {topEx.length>0&&<div className="flex gap-1.5 mt-1.5 flex-wrap">{topEx.map((ex,i)=><span key={i} className="text-[8px] px-1.5 py-0.5 rounded font-bold" style={{background:`${g.color}08`,color:g.color,border:`1px solid ${g.color}15`}}>{ex.name} x{ex.count}</span>)}</div>}
              </div>
            </div>
          </div>
        );
      })}
      <div className="grid grid-cols-2 gap-2 mt-2">
        {[{l:'Total ejercicios',v:totalEx,c:'#ea580c'},{l:'Grupos activos',v:Object.values(counts).filter(c=>c>0).length+'/'+MUSCLE_GROUPS.length,c:'#16a34a'},{l:'Más trabajado',v:(MUSCLE_GROUPS.find(g=>counts[g.key]===maxCount)?.label||'—'),c:'#0891b2'},{l:'Avg/sesión',v:Math.round(totalEx/(logs.length||1)*10)/10,c:'#dc2626'}].map((s,i)=>(
          <div key={i} className="rounded-xl p-3 text-center" style={{background:'rgba(255,255,255,0.4)',backdropFilter:'blur(8px)',border:`1px solid ${s.c}15`}}>
            <div className="text-[8px] text-stone-500 uppercase tracking-wider mb-1">{s.l}</div>
            <div className="text-xl font-black" style={{color:s.c}}>{s.v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BitacoraPanel({logs, getT, getM}) {
  const [text, setText] = React.useState('');
  const [entries, setEntries] = React.useState(() => {
    try { return JSON.parse(localStorage.getItem('kongfit_bitacora')||'[]'); } catch { return []; }
  });
  const [saved, setSaved] = React.useState(false);

  const save = () => {
    if (!text.trim()) return;
    const entry = {date:new Date().toISOString().split('T')[0],time:new Date().toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit'}),text:text.trim()};
    const updated = [entry,...entries].slice(0,50);
    setEntries(updated);
    localStorage.setItem('kongfit_bitacora',JSON.stringify(updated));
    setText(''); setSaved(true);
    setTimeout(()=>setSaved(false),2000);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-xl p-4" style={{background:'rgba(255,255,255,0.4)',backdropFilter:'blur(8px)',border:'1px solid rgba(255,255,255,0.5)'}}>
        <div className="ews-label text-[11px] tracking-[3px] text-amber-700 mb-3">/// NUEVA ENTRADA — {new Date().toLocaleDateString('es-CO')}</div>
        <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Cómo te sentiste, objetivos, notas..." rows={3}
          style={{width:'100%',background:'rgba(255,255,255,0.6)',border:'1px solid rgba(0,0,0,0.08)',borderRadius:'12px',padding:'10px',fontSize:'13px',color:'#1a0a0a',resize:'vertical',fontFamily:'Roboto Condensed',outline:'none',boxSizing:'border-box'}}/>
        <button onClick={save} className="mt-2 px-5 py-2 rounded-lg font-black text-[11px] tracking-[3px] uppercase border-none cursor-pointer transition-all"
          style={{background:saved?'#16a34a':'#ea580c',color:'#fff'}}>
          {saved?'✓ GUARDADO':'GUARDAR'}
        </button>
      </div>
      <div className="flex flex-col gap-2 max-h-[400px] overflow-y-auto">
        {entries.map((e,i)=>(
          <div key={i} className="rounded-xl p-3" style={{background:'rgba(255,255,255,0.35)',backdropFilter:'blur(8px)',borderLeft:'3px solid #ea580c'}}>
            <div className="flex justify-between mb-1">
              <span className="text-[10px] font-black text-amber-700">{e.date}</span>
              <span className="text-[9px] text-stone-400">{e.time}</span>
            </div>
            <p className="text-[13px] text-stone-800 m-0 leading-relaxed">{e.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AnalyticsModule({ logs: externalLogs }) {
  const [internalLogs, setInternalLogs] = useState([]);
  const logs = (externalLogs?.length > 0) ? externalLogs : internalLogs;
  const [timeframe, setTimeframe] = useState('month');
  const [now, setNow] = useState(new Date());
  const [tab, setTab] = useState('charts');

  const getT = l => l.data?.training || l.training_data || {};
  const getM = l => l.data?.metrics || l.metrics || {};
  const getN = l => l.data?.nutrition || l.nutrition_data || {};

  useEffect(() => { if (!externalLogs?.length) { pb.collection('logs').getFullList({sort:'date'}).then(setInternalLogs).catch(()=>{}); } }, [externalLogs]);
  useEffect(() => { const t = setInterval(()=>setNow(new Date()),1000); return ()=>clearInterval(t); }, []);

  const filtered = logs.filter(log => {
    const diff = (new Date()-new Date(log.date))/86400000;
    if (timeframe==='week') return diff<=7;
    if (timeframe==='month') return diff<=30;
    return diff<=365;
  });

  const syncData=[["Fecha","Sync (%)"]],weightData=[["Fecha","Peso"]],kcalData=[["Fecha","KCAL"]],waterData=[["Fecha","H2O"]],coldData=[["Fecha","Ducha (min)"]],durationData=[["Fecha","Duración (min)"]];
  let totalEx=0,totalWater=0,totalKcal=0;
  const discCount={cardio:0,fuerza:0,calistenia:0,mind:0};

  filtered.forEach(log=>{
    const date=log.date?.slice(5)||'-';
    const m=getM(log),t=getT(log),n=getN(log);
    const ex=t.exercises?.length||0;
    const d=t.disciplines||{};
    syncData.push([date,Math.min(ex*10,100)]);
    if(m.weight) weightData.push([date,parseFloat(m.weight)]);
    const kcal=arr=>Array.isArray(arr)?arr.reduce((a,c)=>a+(c.kcal||0),0):0;
    const todayKcal=kcal(n.breakfast)+kcal(n.lunch)+kcal(n.dinner)+(kcal(n.snacks)||0);
    kcalData.push([date,todayKcal]);
    const w=parseInt(m.water||0);waterData.push([date,w]);
    const cf=m.coldWater||'0';const pts=String(cf).split(':');const mins=parseInt(pts[0]||0)+(parseInt(pts[1]||0)/60);
    coldData.push([date,parseFloat(mins.toFixed(1))]);
    const dur=Math.round(((m.trainingDuration)||0)/60);durationData.push([date,dur]);
    totalEx+=ex;totalWater+=w;totalKcal+=todayKcal;
    if(d.cardio)discCount.cardio++;if(d.fuerza)discCount.fuerza++;if(d.calistenia)discCount.calistenia++;if(d.mind)discCount.mind++;
  });

  [syncData,weightData,kcalData,waterData,coldData,durationData].forEach(a=>{if(a.length===1)a.push(['-',0]);});

  const avgWeight=filtered.reduce((a,l)=>a+parseFloat(getM(l).weight||0),0)/(filtered.length||1);
  const avgKcal=totalKcal/(filtered.length||1);
  const dominantDisc=Object.entries(discCount).sort((a,b)=>b[1]-a[1])[0];
  const {counts:muscleCounts}=analyzeExercises(filtered,getT);

  const TB = (id, label) => (
    <button key={id} onClick={()=>setTab(id)}
      className={`flex-1 py-2.5 text-[11px] font-black uppercase tracking-widest rounded-xl transition-all ${tab===id?'bg-amber-700 text-white shadow-md':'text-stone-500 hover:text-stone-800'}`}
      style={{background:tab===id?undefined:'rgba(255,255,255,0.3)',backdropFilter:'blur(8px)',border:'1px solid rgba(255,255,255,0.4)',fontFamily:'Roboto Condensed',cursor:'pointer'}}>
      {label}
    </button>
  );

  return (
    <div className="ews-root pb-10 overflow-x-hidden">
      <style>{ewsStyles}</style>

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {[
          {label:'AVG PESO',value:avgWeight.toFixed(1),unit:'KG',color:'#ea580c',icon:faWeightScale},
          {label:'AVG KCAL',value:Math.round(avgKcal),unit:'',color:'#dc2626',icon:faFireFlameCurved},
          {label:'H2O TOTAL',value:totalWater,unit:' vas',color:'#0891b2',icon:faDroplet},
          {label:'DISCIPLINA',value:dominantDisc?.[0]?.toUpperCase()||'—',unit:'',color:'#16a34a',icon:faDumbbell},
        ].map((s,i)=>(
          <div key={i} className="flex flex-col p-4 gap-1 relative overflow-hidden rounded-xl"
            style={{background:'rgba(255,255,255,0.4)',backdropFilter:'blur(12px)',border:`1px solid ${s.color}15`}}>
            <div className="absolute top-1 right-2 opacity-5 text-5xl pointer-events-none" style={{color:s.color}}><FontAwesomeIcon icon={s.icon}/></div>
            <span className="text-[9px] tracking-[3px] uppercase text-stone-500">{s.label}</span>
            <span className="text-3xl font-black leading-none" style={{color:s.color}}>{s.value}</span>
            <span className="text-[9px] text-stone-400">{s.unit}</span>
          </div>
        ))}
      </div>

      {/* TIMEFRAME */}
      <div className="flex gap-2 mb-3">
        {['week','month','year'].map(tf=>(
          <button key={tf} onClick={()=>setTimeframe(tf)}
            className={`px-4 py-1.5 text-[11px] font-black uppercase tracking-widest rounded-lg transition-all cursor-pointer border-none ${timeframe===tf?'bg-amber-700 text-white shadow-md':'text-stone-500'}`}
            style={{background:timeframe===tf?undefined:'rgba(255,255,255,0.3)',backdropFilter:'blur(8px)',fontFamily:'Roboto Condensed'}}>
            {tf==='week'?'7D':tf==='month'?'30D':'365D'}
          </button>
        ))}
        <span className="text-[10px] text-stone-400 self-center ml-2">{filtered.length} registros</span>
      </div>

      {/* TABS */}
      <div className="flex gap-2 mb-4">
        {TB('charts','📊 Gráficas')}
        {TB('muscles','💪 Músculos')}
        {TB('log','📝 Bitácora')}
      </div>

      {tab==='charts'&&(
        <div className="space-y-4 ews-fadein">
          <div className="ews-card" style={{padding:'16px'}}>
            <CardHeader title="MAPA MUSCULAR" icon={faDumbbell} color="#ea580c" extra={`${filtered.length} sesiones`}/>
            <div className="p-3"><MuscleRadarChart counts={muscleCounts}/></div>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {[
              {title:'SYNC FITNESS',icon:faServer,data:syncData,color:'#16a34a',type:'AreaChart'},
              {title:'EVOLUCIÓN PESO',icon:faWeightScale,data:weightData,color:'#ea580c',type:'LineChart'},
              {title:'INGESTA CALÓRICA',icon:faFireFlameCurved,data:kcalData,color:'#dc2626',type:'ColumnChart'},
              {title:'HIDRATACIÓN H2O',icon:faDroplet,data:waterData,color:'#0891b2',type:'ColumnChart'},
              {title:'DURACIÓN ENTRENO',icon:faStopwatch,data:durationData,color:'#7c3aed',type:'BarChart'},
              {title:'DUCHA FRÍA',icon:faSnowflake,data:coldData,color:'#0e7490',type:'AreaChart'},
            ].map(({title,icon,data,color,type})=>(
              <div key={title} className="ews-card">
                <CardHeader title={title} icon={icon} color={color} extra={data.length>1?`${data.length-1} datos`:null}/>
                <div className="p-2" style={{height:'220px'}}>
                  <Chart chartType={type} width="100%" height="100%" data={data} options={chartOpts(color)}/>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab==='muscles'&&(<div className="ews-fadein"><MuscleStats logs={filtered} getT={getT}/></div>)}
      {tab==='log'&&(<div className="ews-fadein"><BitacoraPanel logs={filtered} getT={getT} getM={getM}/></div>)}
    </div>
  );
}
