
import React, { useState, useEffect } from 'react';
import { Footprints, Trophy, Flame, Droplet, Wheat, Quote, Edit2, CheckCircle2, Circle, Dumbbell, Save, MessageCircle, Send, Heart, Bell, Sparkles, ChevronRight, Target } from 'lucide-react';
import { UserProfile, WaterLog, FoodLog, GroupMember, Post, WorkoutLog, Notification } from '../types';
import { QUOTES, WORKOUT_TYPES } from '../constants';

interface DashboardProps {
  profile: UserProfile;
  currentDate: string; // Global selected date
  waterLogs: WaterLog[];
  setWaterLogs: React.Dispatch<React.SetStateAction<WaterLog[]>>;
  foodLogs: FoodLog[];
  workoutLogs: WorkoutLog[];
  setWorkoutLogs: React.Dispatch<React.SetStateAction<WorkoutLog[]>>;
  members: GroupMember[];
  onUpdateSteps: (steps: number) => void;
  onUpdateProfile: (p: UserProfile) => void;
  posts: Post[];
  onAddPost: (content: string) => void;
  onReact: (postId: string, emoji: string) => void;
  onComment: (postId: string, text: string) => void;
  notifications: Notification[];
}

const Dashboard: React.FC<DashboardProps> = ({ profile, currentDate, waterLogs, setWaterLogs, foodLogs, workoutLogs, setWorkoutLogs, members, onUpdateSteps, onUpdateProfile, posts, onAddPost, onReact, onComment, notifications }) => {
  const [postText, setPostText] = useState('');
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  const hebrewDate = new Intl.DateTimeFormat('he-IL', { timeZone: 'Asia/Jerusalem', dateStyle: 'full' }).format(new Date(currentDate));
  
  const [checklistByDate, setChecklistByDate] = useState<Record<string, any>>(() => {
    const saved = localStorage.getItem('challenge75_checklist_all');
    return saved ? JSON.parse(saved) : {};
  });

  const currentChecklist = checklistByDate[currentDate] || [
    { id: 'workout', label: 'אימון יומי', checked: false },
    { id: 'book', label: '10 עמודים בספר', checked: false },
    { id: 'study', label: 'חצי שעת למידה', checked: false },
    { id: 'nutrition', label: 'תזונה מלאה בירקות וחלבון', checked: false },
    { id: 'no_snack', label: 'התאפקתי לא לנשנש משהו לא קשור', checked: false },
  ];

  const toggleCheck = (id: string) => {
    const updated = currentChecklist.map((item: any) => item.id === id ? { ...item, checked: !item.checked } : item);
    setChecklistByDate(prev => ({ ...prev, [currentDate]: updated }));
    localStorage.setItem('challenge75_checklist_all', JSON.stringify({ ...checklistByDate, [currentDate]: updated }));
  };

  const [isWorkoutModalOpen, setIsWorkoutModalOpen] = useState(false);
  const [workoutForm, setWorkoutForm] = useState({ type: 'אימון כוח', dur: '45', cal: '200', insight: '' });

  const handleSaveWorkout = () => {
    const newWorkout: WorkoutLog = {
      id: Math.random().toString(36).substr(2, 9),
      type: workoutForm.type,
      duration: parseInt(workoutForm.dur),
      caloriesBurned: parseInt(workoutForm.cal),
      insight: workoutForm.insight,
      date: currentDate
    };
    setWorkoutLogs([newWorkout, ...workoutLogs]);
    onAddPost(`סיימתי אימון ${workoutForm.type}! תובנה: ${workoutForm.insight || 'היה אימון מצוין!'} 🦾`);
    setIsWorkoutModalOpen(false);
    setWorkoutForm({ type: 'אימון כוח', dur: '45', cal: '200', insight: '' });
  };

  const consumedCals = foodLogs.reduce((acc, curr) => acc + curr.calories, 0);
  const totalProtein = foodLogs.reduce((acc, curr) => acc + (curr.protein || 0), 0);
  const totalCarbs = foodLogs.reduce((acc, curr) => acc + (curr.carbs || 0), 0);
  const totalFats = foodLogs.reduce((acc, curr) => acc + (curr.fats || 0), 0);
  
  const targetCals = Math.round(profile.initialWeight * 23);
  const myMember = members.find(m => m.id === 'me');
  const mySteps = myMember ? myMember.steps : 0;
  const stepTarget = profile.stepTarget || 10000;

  const startDate = new Date(profile.startDate || '2026-01-11');
  const selDate = new Date(currentDate);
  const diffDays = Math.floor((selDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  const getConclusions = () => {
    if (foodLogs.length === 0) return "יש להזין ארוחות כדי לקבל תובנות אכילה.";
    const averageHunger = foodLogs.reduce((acc, l) => acc + (l.hungerBefore || 0), 0) / foodLogs.length;
    const averageFullness = foodLogs.reduce((acc, l) => acc + (l.fullnessAfter || 0), 0) / foodLogs.length;
    
    if (averageHunger > 0 && averageHunger < 4) return "את מגיעה לארוחות רעבה מדי. נסי להוסיף נשנוש קטן בין הארוחות.";
    if (averageFullness > 8) return "שמת לב שאת מסיימת ארוחות שבעה מדי? נסי להקטין מעט את המנות.";
    return "הקשר שלך עם רעב ושובע נראה מאוזן היום! המשיכי להקשיב לגוף.";
  };

  const handleStepEdit = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    const val = prompt('כמה צעדים הלכת היום?', mySteps.toString());
    if (val !== null) {
      const steps = parseInt(val);
      if (!isNaN(steps)) onUpdateSteps(steps);
    }
  };

  const handleTargetEdit = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    const val = prompt('מה יעד הצעדים היומי החדש שלך?', stepTarget.toString());
    if (val !== null) {
      const target = parseInt(val);
      if (!isNaN(target)) onUpdateProfile({ ...profile, stepTarget: target });
    }
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto pb-32" dir="rtl">
      <div className="text-right space-y-1">
        <h1 className="text-3xl font-black text-right">שלום {profile.name} 👋</h1>
        <p className="text-slate-400 text-xs font-bold text-right">{hebrewDate}</p>
        <p className="text-emerald-600 font-black text-lg text-right">יום {diffDays} / 75</p>
      </div>

      <div className="glass p-8 rounded-[40px] flex flex-col items-center shadow-lg border border-slate-200 bg-white">
         <div className="relative w-44 h-44 mb-6 flex items-center justify-center">
           <svg className="w-full h-full transform -rotate-90 absolute top-0 left-0" viewBox="0 0 100 100">
             <circle cx="50" cy="50" r="42" stroke="#f1f5f9" strokeWidth="6" fill="transparent" />
             <circle cx="50" cy="50" r="42" stroke="#10b981" strokeWidth="6" fill="transparent" strokeDasharray="264" strokeDashoffset={264 - (264 * Math.min(1, consumedCals/targetCals))} className="stroke-linecap-round transition-all duration-1000" />
           </svg>
           <div className="text-center z-10">
             <span className="text-4xl font-black text-emerald-500">{consumedCals}</span>
             <p className="text-[10px] text-slate-400 font-black uppercase tracking-tighter">מתוך {targetCals} קק"ל</p>
           </div>
         </div>
         <div className="w-full grid grid-cols-3 gap-2 pt-4 border-t border-slate-100">
            <MacroMini label="חלבון" val={totalProtein} color="text-blue-500" icon={<Droplet size={14} />} />
            <MacroMini label="פחמימות" val={totalCarbs} color="text-orange-500" icon={<Wheat size={14} />} />
            <MacroMini label="שומן" val={totalFats} color="text-yellow-500" icon={<Flame size={14} />} />
         </div>
      </div>

      <div className="glass p-6 rounded-[32px] space-y-4 border border-slate-200 shadow-sm bg-white">
        <div className="flex justify-between items-center">
           <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl shadow-sm"><Footprints size={24} /></div>
           <div className="text-right flex-1 pr-4">
              <div className="flex items-center justify-end gap-2 mb-1">
                 <div className="flex gap-2">
                    <button type="button" onClick={handleTargetEdit} className="text-slate-400 p-2 bg-slate-50 rounded-xl transition-all hover:bg-slate-200 hover:text-slate-600 shadow-sm" title="עריכת יעד"><Target size={16}/></button>
                    <button type="button" onClick={handleStepEdit} className="text-emerald-600 p-2 bg-emerald-50 rounded-xl transition-all hover:bg-emerald-200 shadow-sm" title="עדכון צעדים"><Edit2 size={16}/></button>
                 </div>
                 <h3 className="font-black text-lg text-right">צעדים יומיים</h3>
              </div>
              <div className="mt-2 w-full h-3 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                 <div className="h-full bg-emerald-500 transition-all duration-700 shadow-[0_0_8px_rgba(16,185,129,0.5)]" style={{ width: `${Math.min(100, (mySteps/stepTarget)*100)}%` }} />
              </div>
              <p className="text-[10px] font-black text-emerald-600 mt-1 text-right">{mySteps.toLocaleString()} / {stepTarget.toLocaleString()} צעדים</p>
           </div>
        </div>

        <div className="pt-6 border-t border-slate-100 space-y-3">
           <h4 className="text-sm font-black text-slate-700 text-right pr-2">צ'ק ליסט יומי</h4>
           <div className="grid grid-cols-1 gap-2">
             {currentChecklist.map((item: any) => (
               <button key={item.id} onClick={() => toggleCheck(item.id)} className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all ${item.checked ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-white border-slate-100 text-slate-500 shadow-sm'}`}>
                 {item.checked ? <CheckCircle2 size={20} className="text-emerald-500"/> : <Circle size={20} className="text-slate-200"/>}
                 <span className="text-sm font-bold text-right flex-1 pr-3">{item.label}</span>
               </button>
             ))}
           </div>
        </div>

        <div className="pt-6 border-t border-slate-100">
           <button onClick={() => setIsWorkoutModalOpen(true)} className="w-full p-4 bg-emerald-600 text-white rounded-2xl font-black flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-all">
              <Dumbbell size={20} /> תיעוד אימון יומי
           </button>
           <div className="mt-4 space-y-2">
              {workoutLogs.filter(w => w.date === currentDate).map(w => (
                <div key={w.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-right shadow-sm">
                   <div className="flex justify-between items-center mb-1">
                     <span className="text-[10px] font-black text-emerald-600">{w.duration} דק' • {w.caloriesBurned} קק"ל</span>
                     <span className="font-black text-sm">{w.type}</span>
                   </div>
                   {w.insight && <p className="text-xs text-slate-500 italic font-bold">"{w.insight}"</p>}
                </div>
              ))}
           </div>
        </div>
      </div>

      <div className="bg-emerald-50 p-6 rounded-[32px] border border-emerald-100 space-y-3 shadow-inner">
         <div className="flex items-center justify-end gap-2 text-emerald-700">
            <h3 className="font-black text-sm">תובנות אכילה (CBT)</h3>
            <Sparkles size={18} />
         </div>
         <p className="text-right text-xs font-bold text-emerald-600/80 leading-relaxed">
            {getConclusions()}
         </p>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center px-2">
          <Trophy size={20} className="text-yellow-500" />
          <h3 className="text-xl font-black text-right">Leaderboard צעדים הקבוצתי</h3>
        </div>
        <div className="bg-white rounded-[32px] border p-4 space-y-3 shadow-sm">
           {members.sort((a,b) => b.steps - a.steps).map((m, i) => (
              <div key={m.id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100 transition-transform hover:scale-[1.01]">
                 <div className="flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${i === 0 ? 'bg-yellow-400 text-white shadow-md' : 'bg-slate-200 text-slate-500'}`}>{i+1}</span>
                    <span className="text-xs font-black text-emerald-600">{m.steps.toLocaleString()}</span>
                 </div>
                 <div className="flex items-center gap-3">
                    <span className="text-sm font-bold">{m.name}</span>
                    <img src={m.avatar} className="w-8 h-8 rounded-full border shadow-sm" />
                 </div>
              </div>
           ))}
        </div>

        <h3 className="text-xl font-black text-right px-2 mt-8">קיר הקבוצה</h3>
        <div className="glass p-4 rounded-3xl border border-slate-200 flex gap-3 bg-white shadow-sm">
          <button onClick={() => { if(postText) { onAddPost(postText); setPostText(''); } }} className="p-3 bg-emerald-600 rounded-2xl text-white active:scale-95 transition-all shadow-md"><Send size={18} /></button>
          <input value={postText} onChange={e => setPostText(e.target.value)} className="flex-1 bg-transparent text-right text-sm outline-none font-bold" placeholder="שתפי משהו עם הקבוצה..." />
          <img src={profile.avatar} className="w-10 h-10 rounded-full border-2 border-emerald-500 shadow-sm" />
        </div>
        <div className="space-y-6">
          {posts.map(post => (
            <div key={post.id} className="glass p-6 rounded-[32px] border border-slate-200 space-y-4 bg-white shadow-sm transition-all">
              <div className="flex justify-between items-start">
                <span className="text-[10px] text-slate-400 font-bold">{new Date(post.timestamp).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}</span>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm font-black">{post.userName}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{post.type === 'manual' ? 'פוסט' : 'הישג'}</p>
                  </div>
                  <img src={post.userAvatar} className="w-10 h-10 rounded-full border border-slate-100 shadow-sm" />
                </div>
              </div>
              <p className="text-right text-sm leading-relaxed font-bold">{post.content}</p>
              <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 flex-row-reverse">
                {['❤️', '🔥', '👏', '💪'].map(emoji => (
                   <button key={emoji} onClick={() => onReact(post.id, emoji)} className="flex items-center gap-1.5 p-1.5 px-2.5 rounded-xl border border-slate-50 bg-slate-50 text-xs font-black transition-all hover:bg-slate-100">
                      <span>{emoji}</span>
                      <span className="text-slate-400">{post.reactions.find(r => r.emoji === emoji)?.count || 0}</span>
                   </button>
                ))}
                <button onClick={() => setActiveCommentId(activeCommentId === post.id ? null : post.id)} className="mr-auto text-slate-400 p-2 hover:bg-slate-50 rounded-full"><MessageCircle size={18}/></button>
              </div>
              {activeCommentId === post.id && (
                 <div className="space-y-3 pt-2">
                    {post.comments.map(c => (
                       <div key={c.id} className="text-right p-2 bg-slate-50 rounded-xl text-xs shadow-sm">
                          <span className="font-black text-emerald-600 block mb-1">{c.userName}</span>
                          <span className="font-bold">{c.content}</span>
                       </div>
                    ))}
                    <div className="flex gap-2">
                       <button onClick={() => { if(commentText) onComment(post.id, commentText); setCommentText(''); }} className="p-2 bg-emerald-600 text-white rounded-xl shadow-sm"><Send size={14}/></button>
                       <input value={commentText} onChange={e => setCommentText(e.target.value)} className="flex-1 bg-slate-50 border rounded-xl p-2 text-right text-xs outline-none focus:border-emerald-500" placeholder="כתבי תגובה..." />
                    </div>
                 </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {isWorkoutModalOpen && (
        <div className="fixed inset-0 z-[200] bg-slate-900/90 flex items-center justify-center p-6 backdrop-blur-sm">
           <div className="bg-white w-full max-w-sm rounded-[40px] p-8 space-y-6 animate-in zoom-in border-2 border-emerald-500 shadow-2xl">
              <h3 className="text-2xl font-black text-center text-right">תיעוד אימון</h3>
              <div className="space-y-4">
                 <select className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-200 font-bold outline-none shadow-sm text-right" value={workoutForm.type} onChange={e => setWorkoutForm({...workoutForm, type: e.target.value})}>
                    {WORKOUT_TYPES.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
                 </select>
                 <div className="grid grid-cols-2 gap-3">
                    <input type="number" className="w-full p-4 bg-slate-50 rounded-2xl border text-center font-black shadow-sm" placeholder="דקות" value={workoutForm.dur} onChange={e => setWorkoutForm({...workoutForm, dur: e.target.value})} />
                    <input type="number" className="w-full p-4 bg-slate-50 rounded-2xl border text-center font-black shadow-sm" placeholder="קק״ל" value={workoutForm.cal} onChange={e => setWorkoutForm({...workoutForm, cal: e.target.value})} />
                 </div>
                 <textarea className="w-full p-4 bg-slate-50 rounded-2xl border text-right font-bold h-24 resize-none shadow-sm focus:border-emerald-500 outline-none" placeholder="מה הצלחתי לעשות הפעם יותר טוב?" value={workoutForm.insight} onChange={e => setWorkoutForm({...workoutForm, insight: e.target.value})} />
              </div>
              <div className="flex gap-4">
                 <button onClick={handleSaveWorkout} className="flex-1 p-5 bg-emerald-600 text-white rounded-2xl font-black shadow-lg">שמור</button>
                 <button onClick={() => setIsWorkoutModalOpen(false)} className="flex-1 p-5 bg-slate-100 rounded-2xl font-bold hover:bg-slate-200 transition-colors">ביטול</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const MacroMini = ({ label, val, color, icon }: any) => (
  <div className="text-center">
    <div className={`mx-auto w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center ${color} shadow-inner`}>{icon}</div>
    <p className="text-[10px] font-black text-slate-400 mt-1 uppercase tracking-tighter">{label}</p>
    <p className={`text-[11px] font-black ${color}`}>{val}ג'</p>
  </div>
);

export default Dashboard;
