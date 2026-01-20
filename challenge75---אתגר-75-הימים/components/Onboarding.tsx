
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { AVATARS } from '../constants';
import { ChevronLeft } from 'lucide-react';

interface OnboardingProps {
  onFinish: (data: UserProfile) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onFinish }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<UserProfile>({
    name: '',
    avatar: AVATARS[0].url,
    initialWeight: 0,
    startDate: new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(new Date()),
  });

  return (
    <div className="min-h-screen p-8 flex flex-col justify-center bg-slate-50 rtl">
      <div className="w-full max-w-md mx-auto space-y-8 animate-in fade-in zoom-in duration-500">
        {step === 1 ? (
          <div className="text-center space-y-8">
            <h1 className="text-4xl font-black text-slate-800">ברוכים הבאים</h1>
            <div className="space-y-2 text-right">
              <label className="text-sm font-black pr-4 text-slate-500">איך קוראים לך?</label>
              <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-6 glass bg-white rounded-[32px] text-center text-xl font-black border border-slate-200 outline-none focus:border-emerald-500 transition-all shadow-sm" placeholder="הקלד שם..." />
            </div>
            <div className="space-y-4 text-right">
              <label className="text-sm font-black pr-4 text-slate-500">בחר דמות מאושרת</label>
              <div className="grid grid-cols-4 gap-4">
                {AVATARS.map(a => (
                  <button key={a.id} onClick={() => setFormData({...formData, avatar: a.url})} className={`aspect-square rounded-[24px] border-4 transition-all overflow-hidden p-1 ${formData.avatar === a.url ? 'border-emerald-500 bg-emerald-50 scale-110 shadow-xl' : 'border-transparent opacity-60 bg-white shadow-sm'}`}>
                    <img src={a.url} alt={a.label} className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            </div>
            <button disabled={!formData.name} onClick={() => setStep(2)} className="w-full p-6 bg-emerald-600 rounded-[32px] font-black text-white flex items-center justify-center gap-2 shadow-2xl active:scale-95 disabled:opacity-50 transition-all">
              המשך <ChevronLeft size={24} />
            </button>
          </div>
        ) : (
          <div className="text-center space-y-8">
            <h2 className="text-3xl font-black text-slate-800">נתונים אישיים</h2>
            <div className="space-y-2 text-right">
              <label className="text-sm font-black pr-4 text-slate-500">משקל נוכחי (ק"ג)</label>
              <input type="number" step="0.1" onChange={e => setFormData({...formData, initialWeight: Number(e.target.value)})} className="w-full p-8 glass bg-white rounded-[32px] text-center text-5xl font-black border border-slate-200 outline-none focus:border-emerald-500 shadow-xl" placeholder="00.0" />
            </div>
            <button disabled={!formData.initialWeight} onClick={() => onFinish(formData)} className="w-full p-6 bg-emerald-600 rounded-[32px] font-black text-white shadow-2xl active:scale-95 transition-all">יצאנו לדרך!</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
