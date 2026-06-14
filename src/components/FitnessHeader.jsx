import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWeightScale, faSnowflake, faGlassWater, faMinus } from '@fortawesome/free-solid-svg-icons';
import { pb } from '../lib/pocketbase';

export const FitnessHeader = ({ syncRatio, mData, update }) => {
  const user = pb.authStore.model;
  const pct  = Math.min(syncRatio, 100);

  return (
    <div className="flex flex-col gap-4 pb-4" style={{ borderBottom: '2px solid #39ff14' }}>

      {/* Título + usuario + sync badge */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-black tracking-[0.25em] flex items-center gap-2"
            style={{ fontSize: 'clamp(18px,4vw,28px)', color: '#5e227f', fontFamily: 'monospace' }}>
            KONGFIT <span style={{ color: '#39ff14' }}>///</span> ENTRENAMIENTO
          </h2>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className="text-[10px] font-black px-2 py-1 uppercase tracking-widest"
              style={{ background: '#5e227f', color: '#39ff14' }}>
              {(user?.username || 'PILOTO').toUpperCase()}
            </span>
            <span className="text-[10px] font-black px-2 py-1 uppercase tracking-widest"
              style={{ background: '#39ff14', color: '#000' }}>
              SYNC: {pct}%
            </span>
          </div>
        </div>

        {/* Métricas — Ducha Fría / Agua / Peso */}
        <div className="flex flex-wrap gap-3 items-end">

          {/* Ducha Fría */}
          <div className="flex flex-col items-center gap-1">
            <span style={{ fontSize: '8px', fontWeight: 900, color: '#5b8dd9', letterSpacing: '1.5px', textTransform: 'uppercase', fontFamily: 'monospace' }}>
              Ducha Fría
            </span>
            <div className="flex overflow-hidden" style={{ border: '2px solid #5b8dd9' }}>
              <div className="px-2 py-2 flex items-center" style={{ background: '#5b8dd9', color: '#fff' }}>
                <FontAwesomeIcon icon={faSnowflake} />
              </div>
              <input
                type="text" placeholder="0:00"
                className="w-16 text-center font-black outline-none bg-transparent"
                style={{ color: '#1a0a2e', fontSize: '13px' }}
                value={mData.coldWater || ''}
                onChange={e => update('metrics', { ...mData, coldWater: e.target.value })}
              />
              <div className="px-1 flex items-center text-[8px] font-black uppercase"
                style={{ color: '#5b8dd9' }}>min</div>
            </div>
          </div>

          {/* Agua */}
          <div className="flex flex-col items-center gap-1">
            <span style={{ fontSize: '8px', fontWeight: 900, color: '#2196f3', letterSpacing: '1.5px', textTransform: 'uppercase', fontFamily: 'monospace' }}>
              Agua
            </span>
            <div className="flex overflow-hidden items-stretch" style={{ border: '2px solid #2196f3' }}>
              <button
                onClick={() => update('metrics', { ...mData, water: (parseInt(mData.water || 0)) + 1 })}
                className="px-2 flex items-center gap-1 font-black text-[11px]"
                style={{ background: '#2196f3', color: '#fff', cursor: 'pointer' }}>
                <FontAwesomeIcon icon={faGlassWater} /><span>+1</span>
              </button>
              <div className="w-9 flex items-center justify-center font-black text-lg"
                style={{ color: '#2196f3', background: '#f4efe6' }}>
                {mData.water || 0}
              </div>
              <div className="px-1 flex items-center text-[8px] font-black uppercase"
                style={{ color: '#2196f3', background: 'rgba(33,150,243,0.06)' }}>vas</div>
              <button
                onClick={() => update('metrics', { ...mData, water: Math.max(0, (parseInt(mData.water || 0)) - 1) })}
                className="px-2 flex items-center"
                style={{ color: '#2196f3', cursor: 'pointer', background: 'transparent' }}>
                <FontAwesomeIcon icon={faMinus} className="text-[10px]" />
              </button>
            </div>
          </div>

          {/* Peso */}
          <div className="flex flex-col items-center gap-1">
            <span style={{ fontSize: '8px', fontWeight: 900, color: '#5e227f', letterSpacing: '1.5px', textTransform: 'uppercase', fontFamily: 'monospace' }}>
              Peso
            </span>
            <div className="flex overflow-hidden" style={{ border: '2px solid #5e227f' }}>
              <div className="px-2 py-2 flex items-center" style={{ background: '#5e227f', color: '#39ff14' }}>
                <FontAwesomeIcon icon={faWeightScale} />
              </div>
              <input
                type="number" placeholder="0.0"
                className="w-16 text-center font-black outline-none bg-transparent"
                style={{ color: '#1a0a2e', fontSize: '13px' }}
                value={mData.weight || ''}
                onChange={e => update('metrics', { ...mData, weight: e.target.value })}
              />
              <div className="px-1 flex items-center text-[8px] font-black uppercase"
                style={{ color: '#5e227f', background: 'rgba(94,34,127,0.06)' }}>kg</div>
            </div>
          </div>

        </div>
      </div>

      {/* Barra sync */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 overflow-hidden"
          style={{ background: 'rgba(94,34,127,0.12)', border: '1px solid rgba(94,34,127,0.25)' }}>
          <div className="h-full transition-all duration-700"
            style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#5e227f,#39ff14)', boxShadow: '0 0 8px #39ff14' }} />
        </div>
        <span className="text-[9px] font-black uppercase tracking-widest shrink-0"
          style={{ color: '#5e227f' }}>{pct}% SYNC</span>
      </div>
    </div>
  );
};