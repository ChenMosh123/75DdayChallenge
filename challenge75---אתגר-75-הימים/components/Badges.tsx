
import React, { useState } from 'react';
import { Award, Zap, Droplet, Brain, Share2, X } from 'lucide-react';

interface BadgesProps {
  onShare: (badgeName: string) => void;
}

const Badges: React.FC<BadgesProps> = ({ onShare }) => {
  const [selectedBadge, setSelectedBadge] = useState<any>(null);

  const badges = [
    { id: 1, icon: <Zap />, label: "לוחם ברזל", desc: "7 ימי התמדה", earned: true },
    { id: 2, icon: <Droplet />, label: "שיטפון מים", desc: "שתייה לפי היעד", earned: true },
    { id: 3, icon: <Brain />, label: "מוח חריף", desc: "20 ימי למידה", earned: false },
    { id: 4, icon: <Award />, label: "מאסטר 75", desc: "סיום האתגר", earned: false },
  ];

  return (
    <div className="p-6 space-y-8 max-w-lg mx-auto pb-32">
      <div className="text-right">
        <h2 className="text-2xl font-black">תגים והישגים</h2>
        <p className="text-xs text-slate-400 font-bold">השגים שצברת במהלך המסע</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {badges.map(b => (
          <div key={b.id} className="relative">
            <div 
              onClick={() => b.earned && setSelectedBadge(b)} 
              className={`glass p-6 rounded-[32px] flex flex-col items-center text-center space-y-3 border transition-all duration-300 h-full ${
                b.earned 
                ? 'border-emerald-200 bg-white shadow-sm hover:scale-[1.02]' 
                : 'opacity-30 border-slate-100 grayscale bg-slate-50'
              }`}
            >
              <div className={`p-4 rounded-2xl ${b.earned ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-100 text-slate-400'}`}>{b.icon}</div>
              <h4 className="font-black text-xs text-slate-800">{b.label}</h4>
              <p className="text-[10px] text-slate-400 font-bold">{b.desc}</p>
            </div>
            {b.earned && (
              <button 
                onClick={(e) => { e.stopPropagation(); onShare(b.label); }}
                className="absolute -top-2 -right-2 p-2 bg-emerald-600 text-white rounded-full shadow-lg hover:scale-110 active:scale-90 transition-all border-2 border-white"
              >
                <Share2 size={12}/>
              </button>
            )}
          </div>
        ))}
      </div>

      {selectedBadge && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-8 bg-slate-950/90 animate-in fade-in">
           <div className="glass p-8 rounded-[40px] text-center space-y-6 max-w-sm w-full bg-white animate-in zoom-in border-2 border-emerald-500 shadow-2xl">
              <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-xl text-white">
                {React.cloneElement(selectedBadge.icon as React.ReactElement, { size: 40 })}
              </div>
              <h3 className="text-2xl font-black text-slate-800">{selectedBadge.label}</h3>
              <p className="text-slate-500 font-bold">{selectedBadge.desc}</p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => { onShare(selectedBadge.label); setSelectedBadge(null); }} 
                  className="w-full bg-emerald-600 p-4 rounded-2xl font-black text-white flex items-center justify-center gap-2 hover:bg-emerald-700 active:scale-95 transition-all"
                >
                   <Share2 size={20} /> שתף בפיד הקבוצתי
                </button>
                <button onClick={() => setSelectedBadge(null)} className="p-3 text-slate-400 font-bold hover:text-slate-600 transition-colors">
                  סגור
                </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Badges;
