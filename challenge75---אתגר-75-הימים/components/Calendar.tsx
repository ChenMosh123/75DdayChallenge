
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X, Footprints, Droplet, Flame, Wheat, Award, Quote, Utensils, Beer, Dumbbell, Sparkles } from 'lucide-react';
import { FoodLog, WorkoutLog, WeightEntry } from '../types';
import { QUOTES } from '../constants';

interface CalendarProps {
  logs: FoodLog[];
  workoutLogs?: WorkoutLog[];
  weightHistory?: WeightEntry[];
  onSelectDate: (date: string) => void; // New callback
}

const Calendar: React.FC<CalendarProps> = ({ logs, workoutLogs = [], weightHistory = [], onSelectDate }) => {
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay()); // Sunday
    return d;
  });

  const [selectedDaySummary, setSelectedDaySummary] = useState<string | null>(null);

  const getWeekDays = (start: Date) => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  };

  const getDayOfChallenge = (date: Date) => {
    const startDate = new Date('2026-01-11');
    const diffTime = date.getTime() - startDate.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const weekDays = getWeekDays(currentWeekStart);
  const weekDatesStr = weekDays.map(d => d.toISOString().split('T')[0]);
  
  const weeklyWorkoutCount = workoutLogs.filter(w => weekDatesStr.includes(w.date)).length;

  const changeWeek = (offset: number) => {
    const d = new Date(currentWeekStart);
    d.setDate(currentWeekStart.getDate() + offset * 7);
    setCurrentWeekStart(d);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
  };

  const isPast = (date: Date) => {
    const today = new Date(); today.setHours(0,0,0,0);
    return date < today && !isToday(date);
  };

  const renderSummaryPopup = () => {
    if(!selectedDaySummary) return null;
    const dateStr = selectedDaySummary;
    const dayLogs = logs.filter(l => l.date === dateStr);
    const dayWorkouts = workoutLogs.filter(w => w.date === dateStr);
    const dayWeight = weightHistory.find(w => w.date === dateStr);
    
    const totals = dayLogs.reduce((acc, l) => ({
      cal: acc.cal + l.calories, pro: acc.pro + l.protein, carb: acc.carb + l.carbs, fat: acc.fat + l.fats
    }), { cal: 0, pro: 0, carb: 0, fat: 0 });

    const dateObj = new Date(dateStr);
    const cDay = getDayOfChallenge(dateObj);

    const getConclusions = () => {
      if (dayLogs.length === 0) return "אין מספיק נתונים לתובנה.";
      const averageHunger = dayLogs.reduce((acc, l) => acc + (l.hungerBefore || 0), 0) / dayLogs.length;
      const averageFullness = dayLogs.reduce((acc, l) => acc + (l.fullnessAfter || 0), 0) / dayLogs.length;
      if (averageHunger < 4) return "רעב גבוה מדי לפני ארוחות.";
      if (averageFullness > 8) return "שובע גבוה מדי בסיום ארוחות.";
      return "איזון מצוין בין רעב לשובע.";
    };

    const navigateDay = (offset: number) => {
       const newD = new Date(dateStr);
       newD.setDate(newD.getDate() + offset);
       setSelectedDaySummary(newD.toISOString().split('T')[0]);
    };

    return (
      <div className="fixed inset-0 z-[300] bg-slate-900/95 flex flex-col p-6 animate-in slide-in-from-bottom duration-300">
         <div className="flex justify-between items-center mb-8">
            <button onClick={() => setSelectedDaySummary(null)} className="p-3 bg-white/10 rounded-full text-white"><X size={28}/></button>
            <div className="flex items-center gap-4 text-white">
               <button onClick={() => navigateDay(1)}><ChevronRight size={24}/></button>
               <div className="text-right">
                  <h3 className="text-xl font-black">{dateObj.toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
                  <p className="text-emerald-400 font-bold text-xs uppercase">יום {cDay} לאתגר</p>
               </div>
               <button onClick={() => navigateDay(-1)}><ChevronLeft size={24}/></button>
            </div>
         </div>

         <div className="flex-1 overflow-y-auto space-y-6 pb-12 scrollbar-hide">
            <div className="grid grid-cols-4 gap-2">
               <SumBox label="קלוריות" val={totals.cal} color="text-white" bg="bg-emerald-500" />
               <SumBox label="חלבון" val={totals.pro} color="text-blue-500" />
               <SumBox label="פחמימה" val={totals.carb} color="text-orange-500" />
               <SumBox label="שומן" val={totals.fat} color="text-yellow-500" />
            </div>

            <div className="bg-white/10 rounded-[32px] p-6 border border-white/10 space-y-4">
               <div className="flex items-center justify-end gap-2 text-emerald-400">
                  <h4 className="text-sm font-black text-right">תובנות אכילה (CBT)</h4>
                  <Sparkles size={16}/>
               </div>
               <p className="text-right text-xs text-white/80 font-bold">"{getConclusions()}"</p>
            </div>

            <div className="bg-white/10 rounded-[32px] p-6 border border-white/10 space-y-4">
               <h4 className="text-sm font-black text-emerald-400 text-right">פעילות גופנית</h4>
               {dayWorkouts.length > 0 ? dayWorkouts.map(w => (
                 <div key={w.id} className="text-right border-r-2 border-emerald-500 pr-4">
                    <p className="text-white font-black">{w.type} - {w.duration} דק'</p>
                    <p className="text-white/60 text-xs italic">"{w.insight || 'ללא תובנות'}"</p>
                 </div>
               )) : <p className="text-white/30 text-center py-2 text-xs">לא תועד אימון</p>}
            </div>

            {dayWeight?.imageUrl && (
              <div className="aspect-[3/4] rounded-[40px] overflow-hidden border-4 border-white/20 shadow-2xl">
                 <img src={dayWeight.imageUrl} className="w-full h-full object-cover" />
              </div>
            )}
            
            <button onClick={() => { onSelectDate(dateStr); setSelectedDaySummary(null); }} className="w-full p-6 bg-emerald-600 rounded-[32px] text-white font-black shadow-xl active:scale-95 transition-all">עבור ליום זה ותעד 🗓️</button>
            
            <div className="bg-white/5 p-6 rounded-[32px] text-center italic text-white/70 text-sm border border-white/10">
               "{QUOTES[cDay % QUOTES.length]}"
            </div>
         </div>
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6 max-w-lg mx-auto pb-32">
      <div className="flex justify-between items-center bg-white p-5 rounded-3xl border shadow-sm">
        <button onClick={() => changeWeek(-1)} className="p-2"><ChevronRight size={24}/></button>
        <div className="text-center">
           <h2 className="text-lg font-black">{currentWeekStart.toLocaleString('he-IL', { month: 'long', year: 'numeric' })}</h2>
           <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">שבוע נוכחי</p>
        </div>
        <button onClick={() => changeWeek(1)} className="p-2"><ChevronLeft size={24}/></button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-6 scrollbar-hide px-1 snap-x">
        {weekDays.map((day, i) => {
          const dateStr = day.toISOString().split('T')[0];
          const cDay = getDayOfChallenge(day);
          const active = isToday(day);
          const past = isPast(day);
          
          return (
            <button key={i} onClick={() => setSelectedDaySummary(dateStr)} className={`min-w-[90px] aspect-[4/5] rounded-[30px] p-3 flex flex-col items-center justify-between border transition-all snap-center ${active ? 'bg-emerald-600 border-emerald-500 text-white shadow-xl scale-110' : past ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-60' : 'bg-white border-slate-100'}`}>
              <span className="text-[10px] font-black uppercase opacity-60">{day.toLocaleDateString('he-IL', { weekday: 'short' })}</span>
              <span className="text-2xl font-black">{day.getDate()}</span>
              <span className={`text-[8px] font-bold ${active ? 'text-emerald-100' : 'text-emerald-700'}`}>יום {cDay}</span>
            </button>
          );
        })}
      </div>

      <div className="bg-white p-6 rounded-[32px] border shadow-sm space-y-6">
         <h3 className="text-sm font-black text-slate-700 text-right pr-2">בקרות שבועיות</h3>
         <div className="grid grid-cols-2 gap-4">
            <Counter icon={<Utensils size={18}/>} label="אכילה בחוץ" current={0} target={3} color="orange" />
            <Counter icon={<Beer size={18}/>} label="אלכוהול" current={0} target={1} color="purple" />
         </div>
         
         <div className="pt-4 border-t space-y-4">
            <h3 className="text-sm font-black text-slate-700 text-right pr-2">סיכום פעילות שבועי</h3>
            <div className="grid grid-cols-2 gap-4">
               <div className="p-4 bg-emerald-50 rounded-2xl flex flex-col items-center gap-1 border border-emerald-100">
                  <Dumbbell size={18} className="text-emerald-600"/>
                  <span className="text-xl font-black text-emerald-700">{weeklyWorkoutCount}</span>
                  <span className="text-[10px] font-bold text-emerald-600 uppercase">אימונים</span>
               </div>
               <div className="p-4 bg-blue-50 rounded-2xl flex flex-col items-center gap-1 border border-blue-100">
                  <Footprints size={18} className="text-blue-600"/>
                  <span className="text-xl font-black text-blue-700">70k+</span>
                  <span className="text-[10px] font-bold text-blue-600 uppercase">צעדים (משוער)</span>
               </div>
            </div>
         </div>
      </div>

      {renderSummaryPopup()}
    </div>
  );
};

const Counter = ({ icon, label, current, target, color }: any) => {
  const [val, setVal] = useState(current);
  return (
    <div className={`flex flex-col items-center gap-2 p-4 bg-${color}-50/50 rounded-2xl border border-${color}-100 shadow-sm`}>
       <div className={`flex items-center gap-2 text-${color}-600 font-black`}>
         {icon}
         <span className="text-[10px] uppercase tracking-tighter">{label}</span>
       </div>
       <div className="flex items-center gap-4 bg-white px-3 py-1 rounded-xl shadow-inner border">
          <button onClick={() => setVal(val + 1)} className="text-xl font-black text-emerald-500 active:scale-90">+</button>
          <span className={`text-xl font-black ${val > target ? 'text-red-500 animate-pulse' : 'text-slate-800'}`}>{val}/{target}</span>
          <button onClick={() => setVal(Math.max(0, val - 1))} className="text-xl font-black text-red-400 active:scale-90">-</button>
       </div>
    </div>
  );
};

const SumBox = ({ label, val, color, bg = 'bg-white/10' }: any) => (
  <div className={`${bg} rounded-2xl p-3 text-center border border-white/10`}>
     <p className={`text-sm font-black ${color}`}>{val}</p>
     <p className="text-[8px] font-bold text-white/50 uppercase tracking-tighter">{label}</p>
  </div>
);

export default Calendar;
