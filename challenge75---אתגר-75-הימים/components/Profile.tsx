
import React, { useState, useRef } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts';
import { ChevronRight, LogOut, Award, History, Plus, Camera, Utensils, X } from 'lucide-react';
import { UserProfile, WeightEntry } from '../types';

interface ProfileProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  weightHistory: WeightEntry[];
  setWeightHistory: React.Dispatch<React.SetStateAction<WeightEntry[]>>;
  onLogWeight: () => void;
  mealPhotos?: string[];
}

const Profile: React.FC<ProfileProps> = ({ profile, onUpdateProfile, weightHistory, setWeightHistory, onLogWeight, mealPhotos = [] }) => {
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const currentWeight = weightHistory.length > 0 ? weightHistory[weightHistory.length - 1].weight : profile.initialWeight;
  const initialWeight = weightHistory.length > 0 ? weightHistory[0].weight : profile.initialWeight;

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
      
      setWeightHistory(prev => [...prev, {
        date: new Date().toLocaleDateString('en-CA'),
        weight: currentWeight,
        imageUrl: base64
      }]);
      stopCamera();
    }
  };

  const bodyPhotos = weightHistory.filter(w => w.imageUrl).map(w => w.imageUrl!);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col items-center space-y-4 text-center">
        <div className="relative">
          <div className="w-28 h-28 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 p-1 shadow-2xl shadow-emerald-500/20">
            <img 
              src={profile.avatar} 
              className="w-full h-full rounded-full border-4 border-white object-cover shadow-inner" 
              alt="Avatar" 
            />
          </div>
          <div className="absolute -bottom-1 -right-1 p-2 bg-emerald-500 rounded-2xl border-4 border-white shadow-lg">
             <Award size={18} className="text-white"/>
          </div>
        </div>
        <div>
          <h1 className="text-3xl font-black">{profile.name}</h1>
          <p className="text-sm text-slate-500 font-black uppercase tracking-widest">חלק מהאתגר הקבוצתי 🤝</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
          <div className="bg-emerald-50 p-6 rounded-[32px] text-center border border-emerald-100 shadow-sm transition-all hover:scale-[1.02]">
             <p className="text-[10px] text-emerald-600 font-black uppercase mb-1">משקל נוכחי</p>
             <p className="text-2xl font-black text-emerald-700">{currentWeight} ק"ג</p>
          </div>
          <div className="bg-blue-50 p-6 rounded-[32px] text-center border border-blue-100 shadow-sm transition-all hover:scale-[1.02]">
             <p className="text-[10px] text-blue-600 font-black uppercase mb-1">משקל התחלתי</p>
             <p className="text-2xl font-black text-blue-700">{initialWeight} ק"ג</p>
          </div>
      </div>

      <div className="glass p-6 rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between mb-8 px-2">
          <button 
            onClick={onLogWeight}
            className="p-2.5 bg-emerald-100 text-emerald-600 rounded-full hover:bg-emerald-200 active:scale-90 transition-all border border-emerald-200"
          >
             <Plus size={22} />
          </button>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-black tracking-tight">היסטוריית משקל</h3>
            <History className="text-slate-400" size={18} />
          </div>
        </div>
        <div className="h-56 w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weightHistory} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
              <defs>
                <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="date" 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }}
                tickFormatter={(val) => new Date(val).toLocaleDateString('he-IL', { day: 'numeric', month: 'short' })}
              />
              <YAxis 
                domain={['dataMin - 2', 'dataMax + 2']} 
                hide 
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', fontSize: '12px', fontWeight: 'bold' }}
                itemStyle={{ color: '#10b981' }}
              />
              <Area 
                type="monotone" 
                dataKey="weight" 
                stroke="#10b981" 
                strokeWidth={4} 
                fillOpacity={1} 
                fill="url(#colorWeight)" 
                animationDuration={1500}
              >
                <LabelList dataKey="weight" position="top" style={{ fontSize: '12px', fontWeight: '800', fill: '#10b981' }} />
              </Area>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-8 px-1">
          <div className="space-y-3">
             <div className="flex justify-between items-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">תמונות גוף (שינוי)</p>
                <div className="h-[1px] flex-1 bg-slate-100 mx-4" />
                <span className="text-[10px] font-bold text-slate-300">{bodyPhotos.length} תמונות</span>
             </div>
             <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                <button 
                  onClick={startCamera}
                  className="min-w-[120px] aspect-[3/4] rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 space-y-2 hover:bg-emerald-50 transition-colors"
                >
                   <Camera size={24} />
                   <span className="text-[10px] font-black uppercase">צלם היום</span>
                </button>
                {bodyPhotos.map((url, i) => (
                   <div key={i} className="min-w-[120px] aspect-[3/4] rounded-2xl overflow-hidden shadow-sm border border-slate-100 transition-transform hover:scale-105">
                      <img src={url} className="w-full h-full object-cover" alt={`update ${i}`} />
                   </div>
                ))}
             </div>
          </div>

          <div className="space-y-3">
             <div className="flex justify-between items-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">תמונות ארוחות</p>
                <div className="h-[1px] flex-1 bg-slate-100 mx-4" />
                <span className="text-[10px] font-bold text-slate-300">{mealPhotos.length} תמונות</span>
             </div>
             <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                {mealPhotos.length > 0 ? (
                   mealPhotos.map((url, i) => (
                      <div key={i} className="min-w-[100px] aspect-square rounded-2xl overflow-hidden shadow-sm border border-slate-100 transition-transform hover:scale-105">
                         <img src={url} className="w-full h-full object-cover" alt={`Meal ${i}`} />
                      </div>
                   ))
                ) : (
                   <div className="w-full py-8 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                      <Utensils size={32} className="mx-auto text-slate-300 mb-2 opacity-40" />
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-tight">עדיין אין תמונות ארוחות</p>
                   </div>
                )}
             </div>
          </div>
      </div>

      <button 
        onClick={() => {
           if(confirm('האם ברצונך להתנתק?')) {
             localStorage.clear();
             window.location.reload();
           }
        }}
        className="w-full p-5 bg-red-50 text-red-600 font-black rounded-[24px] flex items-center justify-between border border-red-100 hover:bg-red-100 transition-colors mt-8"
      >
        <ChevronRight size={18} className="opacity-20"/>
        <div className="flex items-center gap-4">
           <span>התנתקות</span>
           <LogOut size={20} />
        </div>
      </button>

      {showCamera && (
        <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center">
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

export default Profile;
