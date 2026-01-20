
import React, { useState, useEffect, useRef } from 'react';
import { Home, Award, Utensils, Calendar as CalendarIcon, Plus, Weight, Bell, X, Camera } from 'lucide-react';
import { NavigationTab, UserProfile, WeightEntry, FoodLog, WorkoutLog, WaterLog, Post, GroupMember, Notification } from './types';
import { AVATARS } from './constants';
import Dashboard from './components/Dashboard';
import Onboarding from './components/Onboarding';
import Meals from './components/Meals';
import Calendar from './components/Calendar';
import Badges from './components/Badges';
import Profile from './components/Profile';
import NotificationsPage from './components/NotificationsPage';

const App: React.FC = () => {
  const getIsraelDateStr = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  
  const [activeTab, setActiveTab] = useState<NavigationTab>(NavigationTab.HOME);
  const [currentDate, setCurrentDate] = useState(getIsraelDateStr());
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isWeightModalOpen, setIsWeightModalOpen] = useState(false);
  const [weightValue, setWeightValue] = useState('');
  const [weightPhoto, setWeightPhoto] = useState<string | null>(null);
  const [showNotifsPage, setShowNotifsPage] = useState(false);
  const [loading, setLoading] = useState(true);

  // Persistence State
  const [profile, setProfile] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('challenge75_profile');
    return saved ? JSON.parse(saved) : null;
  });

  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>(() => {
    const saved = localStorage.getItem('challenge75_weightHistory');
    return saved ? JSON.parse(saved) : [];
  });

  const [foodLogs, setFoodLogs] = useState<FoodLog[]>(() => {
    const saved = localStorage.getItem('challenge75_foodLogs');
    return saved ? JSON.parse(saved) : [];
  });

  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>(() => {
    const saved = localStorage.getItem('challenge75_workoutLogs');
    return saved ? JSON.parse(saved) : [];
  });

  const [posts, setPosts] = useState<Post[]>(() => {
    const saved = localStorage.getItem('challenge75_posts');
    return saved ? JSON.parse(saved) : [];
  });

  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  const [groupMembers, setGroupMembers] = useState<GroupMember[]>([
    { id: 'me', name: profile?.name || 'אני', avatar: profile?.avatar || AVATARS[0].url, steps: 0 },
    { id: '2', name: 'אורטל', avatar: AVATARS[1].url, steps: 8400 },
    { id: '3', name: 'עידן', avatar: AVATARS[2].url, steps: 12400 },
  ]);

  // Sync state to LocalStorage
  useEffect(() => { if(profile) localStorage.setItem('challenge75_profile', JSON.stringify(profile)); }, [profile]);
  useEffect(() => { localStorage.setItem('challenge75_weightHistory', JSON.stringify(weightHistory)); }, [weightHistory]);
  useEffect(() => { localStorage.setItem('challenge75_foodLogs', JSON.stringify(foodLogs)); }, [foodLogs]);
  useEffect(() => { localStorage.setItem('challenge75_workoutLogs', JSON.stringify(workoutLogs)); }, [workoutLogs]);
  useEffect(() => { localStorage.setItem('challenge75_posts', JSON.stringify(posts)); }, [posts]);

  useEffect(() => {
    setLoading(false);
  }, []);

  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      console.error("Camera access denied", err);
      setShowCamera(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(t => t.stop());
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      ctx?.drawImage(videoRef.current, 0, 0);
      const base64 = canvasRef.current.toDataURL('image/jpeg');
      setWeightPhoto(base64);
      stopCamera();
    }
  };

  const addPost = (content: string, type: Post['type'] = 'manual') => {
    if (!profile) return;
    const newPost: Post = {
      id: Math.random().toString(36).substr(2, 9),
      userId: 'me', userName: profile.name, userAvatar: profile.avatar,
      content, timestamp: new Date().toISOString(), type, reactions: [], comments: []
    };
    setPosts([newPost, ...posts]);
  };

  const handleSaveWeight = () => {
    const w = parseFloat(weightValue);
    if(!isNaN(w)) {
      const entry = { date: currentDate, weight: w, imageUrl: weightPhoto || undefined };
      setWeightHistory([...weightHistory, entry]);
      setIsWeightModalOpen(false); setWeightValue(''); setWeightPhoto(null);
      addPost(`עדכנתי משקל היום! ממשיכים בכל הכוח ⚖️`);
      setIsProfileOpen(true);
    }
  };

  const handleUpdateSteps = (s: number) => {
    setGroupMembers(prev => prev.map(m => m.id === 'me' ? {...m, steps: s} : m));
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>;

  if (!profile) return <Onboarding onFinish={(data) => { 
    const prof = { ...data, stepTarget: 10000, startDate: '2026-01-11' };
    setProfile(prof);
    setWeightHistory([{ date: getIsraelDateStr(), weight: data.initialWeight }]);
  }} />;

  return (
    <div className="pb-28 min-h-screen bg-slate-50 text-slate-900 rtl">
      <header className="fixed top-0 left-0 right-0 z-40 px-6 py-4 flex justify-between items-center glass border-b border-slate-200 bg-white/70">
        <button onClick={() => setIsProfileOpen(true)} className="w-10 h-10 rounded-full border-2 border-emerald-500 overflow-hidden shadow-sm hover:scale-110 transition-transform">
          <img src={profile.avatar} className="w-full h-full object-cover" />
        </button>
        <div className="flex-1 text-center">
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{new Date(currentDate).toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'short' })}</span>
        </div>
        <button onClick={() => setShowNotifsPage(true)} className="relative p-2 bg-slate-100 rounded-xl text-slate-400 hover:bg-slate-200 transition-colors">
           <Bell size={24} />
           {notifications.some(n => !n.read) && <span className="absolute top-1.5 right-1.5 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />}
        </button>
      </header>

      <main className="pt-20">
        {activeTab === NavigationTab.HOME && (
          <Dashboard 
            profile={{ ...profile, startDate: profile.startDate || '2026-01-11' }} 
            currentDate={currentDate}
            waterLogs={[]} setWaterLogs={() => {}}
            foodLogs={foodLogs.filter(l => l.date === currentDate)} 
            workoutLogs={workoutLogs} setWorkoutLogs={setWorkoutLogs}
            members={groupMembers} onUpdateSteps={handleUpdateSteps}
            onUpdateProfile={setProfile}
            posts={posts} onAddPost={addPost} 
            onReact={() => {}} onComment={() => {}}
            notifications={notifications}
          />
        )}
        {activeTab === NavigationTab.MEALS && <Meals logs={foodLogs} setLogs={setFoodLogs} selectedDate={currentDate} onDateChange={setCurrentDate} />}
        {activeTab === NavigationTab.CALENDAR && <Calendar logs={foodLogs} workoutLogs={workoutLogs} weightHistory={weightHistory} onSelectDate={(d) => { setCurrentDate(d); setActiveTab(NavigationTab.HOME); }} />}
        {activeTab === NavigationTab.BADGES && <Badges onShare={(n) => addPost(`השגתי תג חדש: ${n}! 🏆`, 'badge')} />}
      </main>

      {showNotifsPage && <NotificationsPage notifications={notifications} onClose={() => setShowNotifsPage(false)} />}

      {isProfileOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-50 overflow-y-auto pb-32 animate-in slide-in-from-left">
           <header className="p-6 flex justify-between items-center bg-white border-b sticky top-0 z-10">
              <button onClick={() => setIsProfileOpen(false)} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-all"><X size={24}/></button>
              <h2 className="text-xl font-black text-right">הפרופיל שלי</h2>
           </header>
           <div className="px-6">
              <Profile profile={profile} onUpdateProfile={setProfile} weightHistory={weightHistory} setWeightHistory={setWeightHistory} onLogWeight={() => { setIsWeightModalOpen(true); setIsProfileOpen(false); }} />
           </div>
        </div>
      )}

      <nav className="fixed bottom-0 left-0 right-0 glass border-t px-6 py-4 flex justify-between items-center z-50 rounded-t-[40px] shadow-2xl bg-white">
        <NavItem active={activeTab === NavigationTab.HOME} onClick={() => setActiveTab(NavigationTab.HOME)} icon={<Home size={24} />} label="בית" />
        <NavItem active={activeTab === NavigationTab.BADGES} onClick={() => setActiveTab(NavigationTab.BADGES)} icon={<Award size={24} />} label="תגים" />
        <div className="relative -top-10">
          <button onClick={() => setIsAddMenuOpen(true)} className="bg-emerald-600 p-6 rounded-full text-white shadow-2xl border-4 border-white active:scale-95 transition-all"><Plus size={36} strokeWidth={3} /></button>
        </div>
        <NavItem active={activeTab === NavigationTab.CALENDAR} onClick={() => setActiveTab(NavigationTab.CALENDAR)} icon={<CalendarIcon size={24} />} label="לוח" />
        <NavItem active={activeTab === NavigationTab.MEALS} onClick={() => setActiveTab(NavigationTab.MEALS)} icon={<Utensils size={24} />} label="ארוחות" />
      </nav>

      {isAddMenuOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-end" onClick={() => setIsAddMenuOpen(false)}>
          <div className="w-full glass bg-white rounded-t-[40px] p-8 animate-in slide-in-from-bottom" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-8 flex-row-reverse">
               <h3 className="text-xl font-black text-right">עדכון נתונים</h3>
               <button onClick={() => setIsAddMenuOpen(false)} className="p-2 bg-slate-100 rounded-full"><X size={24}/></button>
            </div>
            <div className="grid grid-cols-3 gap-6 mb-8">
              <MenuBtn icon={<Weight size={32}/>} label="משקל" onClick={() => { setIsWeightModalOpen(true); setIsAddMenuOpen(false); }} />
            </div>
          </div>
        </div>
      )}

      {isWeightModalOpen && (
        <div className="fixed inset-0 z-[110] bg-slate-950/90 flex items-center justify-center p-6">
          <div className="bg-white p-8 rounded-[40px] w-full max-w-sm space-y-6">
            <h3 className="text-2xl font-black text-center text-right">עדכון משקל ({new Date(currentDate).toLocaleDateString('he-IL')})</h3>
            <input type="number" step="0.1" className="w-full p-6 text-center text-4xl font-black rounded-3xl outline-none bg-slate-50 border shadow-inner" placeholder="00.0" value={weightValue} onChange={(e) => setWeightValue(e.target.value)} />
            <button onClick={startCamera} className="w-full p-4 bg-slate-100 rounded-2xl flex items-center justify-center gap-2 font-black border shadow-sm hover:bg-slate-200 transition-colors"><Camera size={20} /> צרף תמונת גוף</button>
            {weightPhoto && <img src={weightPhoto} className="w-24 h-24 mx-auto rounded-xl object-cover border-4 border-emerald-500 shadow-lg" />}
            <div className="flex gap-4">
              <button onClick={handleSaveWeight} className="flex-1 p-5 bg-emerald-600 rounded-2xl text-white font-black shadow-lg">שמור</button>
              <button onClick={() => setIsWeightModalOpen(false)} className="flex-1 p-5 bg-slate-100 rounded-2xl font-bold">ביטול</button>
            </div>
          </div>
        </div>
      )}

      {showCamera && (
        <div className="fixed inset-0 z-[120] bg-black flex flex-col items-center justify-center">
          <video ref={videoRef} autoPlay playsInline className="w-full max-h-screen object-cover" />
          <canvas ref={canvasRef} className="hidden" />
          <div className="absolute bottom-10 left-0 right-0 p-8 flex justify-between items-center px-12">
            <button onClick={stopCamera} className="text-white p-4 glass rounded-full"><X size={32}/></button>
            <button onClick={capturePhoto} className="w-20 h-20 bg-white rounded-full border-8 border-slate-400/50" />
            <div className="w-16" />
          </div>
        </div>
      )}
    </div>
  );
};

const NavItem = ({ active, icon, label, onClick }: any) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-emerald-500 scale-110' : 'text-slate-400 opacity-60'}`}>
    {icon}<span className="text-[10px] font-black">{label}</span>
  </button>
);

const MenuBtn = ({ icon, label, onClick }: any) => (
  <button onClick={onClick} className="flex flex-col items-center gap-2 group">
    <div className="p-6 bg-slate-50 rounded-3xl text-emerald-600 border border-slate-100 shadow-sm transition-all group-active:scale-90 group-hover:bg-emerald-50">{icon}</div>
    <span className="text-xs font-black">{label}</span>
  </button>
);

export default App;
