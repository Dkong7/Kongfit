import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faVideo, faStar as faStarSolid, faPen, faFloppyDisk, faCheck } from '@fortawesome/free-solid-svg-icons';
import { faStar as faStarRegular } from '@fortawesome/free-regular-svg-icons';

const extractDriveId = (input) => {
  if (!input) return '';
  const match = input.match(/[-\w]{25,}/);
  return match ? match[0] : input;
};

export const ExerciseCard = ({
  ex, isFav, uses = 0, isSelected, isEditing, isUpdating,
  editState, setEditState, onToggleFavorite, onAddExercise, onStartEdit, onSaveEdit
}) => {
  const cleanId = extractDriveId(ex.driveId);
  const thumbUrl = `https://drive.google.com/thumbnail?id=${cleanId}&sz=w800`;

  return (
    <div
      onClick={() => !isSelected && !isEditing && onAddExercise()}
      className="flex flex-col overflow-hidden relative transition-all"
      style={{
        background: '#fff8f5',
        border: isSelected ? '2px solid #39ff14' : '2px solid #5e227f',
        opacity: isSelected ? 0.6 : 1,
        cursor: isSelected ? 'not-allowed' : 'pointer',
        boxShadow: isSelected ? '0 0 12px rgba(57,255,20,0.3)' : 'none',
      }}
      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.boxShadow = '0 0 16px rgba(94,34,127,0.4)'; }}
      onMouseLeave={e => { if (!isSelected) e.currentTarget.style.boxShadow = 'none'; }}
    >
      {/* Thumbnail */}
      <div className="w-full relative overflow-hidden"
        style={{ aspectRatio:'16/9', background:'#1a0a2e' }}>
        <FontAwesomeIcon icon={faVideo}
          className="absolute inset-0 m-auto text-4xl z-0"
          style={{ color:'#5e227f', opacity:0.3 }} />
        <img src={thumbUrl} alt={ex.name}
          className="absolute inset-0 w-full h-full object-cover z-10 transition-opacity"
          onError={e => e.target.style.opacity = 0} />

        {/* Overlay oscuro en hover */}
        <div className="absolute inset-0 z-20 transition-opacity opacity-0 hover:opacity-100"
          style={{ background:'rgba(94,34,127,0.15)' }} />

        {/* Botones top-right */}
        <div className="absolute top-2 right-2 z-30 flex gap-1.5">
          <button
            onClick={e => { e.stopPropagation(); isEditing ? onSaveEdit(e) : onStartEdit(e); }}
            className="w-7 h-7 flex items-center justify-center transition-all text-[11px]"
            style={{
              background: isEditing ? '#39ff14' : 'rgba(255,255,255,0.9)',
              color: isEditing ? '#000' : '#5e227f',
              border: `1px solid ${isEditing ? '#39ff14' : '#5e227f'}`,
            }}>
            <FontAwesomeIcon icon={isEditing ? faFloppyDisk : faPen} />
          </button>
          {!isEditing && (
            <button
              onClick={e => { e.stopPropagation(); onToggleFavorite && onToggleFavorite(e); }}
              className="w-7 h-7 flex items-center justify-center text-[11px] transition-all"
              style={{
                background: 'rgba(255,255,255,0.9)',
                color: isFav ? '#f59e0b' : '#9ca3af',
                border: `1px solid ${isFav ? '#f59e0b' : '#d1d5db'}`,
              }}>
              <FontAwesomeIcon icon={isFav ? faStarSolid : faStarRegular} />
            </button>
          )}
        </div>

        {/* Badge seleccionado */}
        {isSelected && (
          <div className="absolute bottom-2 left-2 z-30 flex items-center gap-1 px-2 py-0.5 text-[9px] font-black uppercase"
            style={{ background:'#39ff14', color:'#000' }}>
            <FontAwesomeIcon icon={faCheck} /> EN RUTINA
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-2" style={{ background:'#fff8f5' }}>
        {isEditing ? (
          <input autoFocus type="text"
            className="w-full px-2 py-1 text-xs font-bold outline-none"
            style={{ background:'rgba(94,34,127,0.08)', border:'1px solid #5e227f', color:'#1a0a2e' }}
            value={editState?.name || ex.name}
            onChange={e => setEditState && setEditState({...editState, name: e.target.value})}
            onClick={e => e.stopPropagation()} />
        ) : (
          <span className="text-[11px] font-black uppercase leading-tight line-clamp-2"
            style={{ color:'#1a0a2e', letterSpacing:'0.05em' }}>{ex.name}</span>
        )}

        <div className="flex items-center justify-between mt-auto pt-1"
          style={{ borderTop:'1px solid rgba(94,34,127,0.1)' }}>
          <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5"
            style={{ color:'#5e227f', background:'rgba(94,34,127,0.08)' }}>
            {uses > 0 ? `×${uses} usos` : 'Sin usos'}
          </span>
          <div className="flex gap-[3px] items-center">
            {[1,2,3].map(lvl => (
              <div key={lvl} className="h-1.5 w-3 transition-all"
                style={{
                  background: (ex.difficulty || 1) >= lvl ? '#5e227f' : 'rgba(94,34,127,0.15)',
                  borderRadius:'1px'
                }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
