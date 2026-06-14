import { useState, useEffect } from 'react';
import { pb } from './lib/pocketbase';
import { useSyncStatus } from './lib/useSyncStatus';
import FitnessModule from './components/FitnessModule';
import NutritionModule from './components/NutritionModule';
import AnalyticsModule from './components/AnalyticsModule';
import SocialModule from './components/SocialModule';
import { Navbar } from './components/Navbar';
import LoginScreen from './components/LoginScreen';

const TODAY = new Date().toISOString().split('T')[0];
const EMPTY_DATA = {
  training:  { target:[], exercises:[], favorites:[], disciplines:{ cardio:false, fuerza:false, calistenia:false, mind:false } },
  nutrition: { breakfast:[], lunch:[], dinner:[], snacks:[] },
  metrics:   { weight:'', water:0, coldWater:'', trainingDuration:0 },
};

export default function App() {
  const [isAuth,     setIsAuth]     = useState(pb.authStore.isValid);
  const [data,       setData]       = useState({ ...EMPTY_DATA, date: TODAY });
  const [isSaving,   setIsSaving]   = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [activeTab,  setActiveTab]  = useState('fitness');
  const [prevLogs,   setPrevLogs]   = useState([]);
  const [recordId,   setRecordId]   = useState(null);

  const { syncState, syncMessage, triggerSync, isOnline } = useSyncStatus('kongfit');

  useEffect(() => {
    return pb.authStore.onChange((token, model) => {
      setIsAuth(!!model);
    });
  }, []);

  const update = (k, v) => setData(p => ({ ...p, [k]: v }));

  useEffect(() => {
    if (!isAuth) return;
    const userId = pb.authStore.model?.id;
    async function load() {
      try {
        const filter = userId ? `date="${TODAY}" && user="${userId}"` : `date="${TODAY}"`;
        const rec = await pb.collection('logs').getFirstListItem(filter);
        setRecordId(rec.id);
        const d = rec.data || {};
        setData({
          date:      rec.date || TODAY,
          training:  d.training  || EMPTY_DATA.training,
          nutrition: d.nutrition || EMPTY_DATA.nutrition,
          metrics:   d.metrics   || EMPTY_DATA.metrics,
        });
      } catch {
        setRecordId(null);
        setData({ ...EMPTY_DATA, date: TODAY });
      }
      try {
        const filter = userId ? `date<"${TODAY}" && user="${userId}"` : `date<"${TODAY}"`;
        const hist = await pb.collection('logs').getList(1, 30, { filter, sort: '-date' });
        setPrevLogs(hist.items);
      } catch {}
    }
    load();
  }, [isAuth]);

  const handleTimerStop = (seconds) => {
    setData(p => ({ ...p, metrics: { ...p.metrics, trainingDuration: seconds } }));
  };

  const handleSave = async () => {
    setIsSaving(true); setSaveStatus(null);
    const userId = pb.authStore.model?.id || '';
    const payload = {
      user: userId,
      date: data.date,
      data: { training: data.training, nutrition: data.nutrition, metrics: data.metrics },
    };
    try {
      if (recordId) {
        await pb.collection('logs').update(recordId, payload);
      } else {
        const rec = await pb.collection('logs').create(payload);
        setRecordId(rec.id);
      }
      setSaveStatus('success');
      triggerSync(data);
    } catch(e) {
      console.error('SAVE ERROR:', e.message);
      setSaveStatus('error');
    }
    setIsSaving(false);
    setTimeout(() => setSaveStatus(null), 3000);
  };

  if (!isAuth) {
    return <LoginScreen onLogin={() => setIsAuth(true)} />;
  }

  const d = data.training.disciplines;
  const dailyProgress = ((d.cardio?1:0)+(d.fuerza?1:0)+(d.calistenia?1:0)+(d.mind?1:0)) * 25;
  const globalProgress = prevLogs.length > 0
    ? Math.min(Math.round(
        prevLogs.reduce((a, l) => {
          const t = l.data?.training || l.training_data || {};
          return a + Math.min((t.exercises?.length||0)*10, 100);
        }, 0) / prevLogs.length
      ), 100)
    : 0;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#f4efe6' }}>
      <Navbar
        dailyProgress={dailyProgress}
        globalProgress={globalProgress}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onSave={handleSave}
        isSaving={isSaving}
        saveStatus={saveStatus}
        onTimerStop={handleTimerStop}
        syncState={syncState}
        syncMessage={syncMessage}
        isOnline={isOnline}
      />
      <div className="w-full px-3 md:px-6 pb-10 mt-4">
        {activeTab === 'fitness'   && <FitnessModule   data={data} update={update} prevLogs={prevLogs} />}
        {activeTab === 'nutrition' && <NutritionModule data={data} update={update} />}
        {activeTab === 'analytics' && <AnalyticsModule logs={prevLogs} />}
        {activeTab === 'social'    && <SocialModule />}
      </div>
    </div>
  );
}
