
import React, { useState, useRef, useEffect } from 'react';
import { Camera, Search, Plus, X, Flame, Droplet, Wheat, ChevronLeft, ChevronRight, Trash2, Edit, Save, Keyboard, Loader2, AlertCircle, Minus, PlusCircle, ChevronDown } from 'lucide-react';
import { FoodLog, MealType } from '../types';
import { MEAL_TYPES, ISRAELI_FOOD_DB, FOOD_UNITS } from '../constants';
import { analyzeFoodImage, searchFood } from '../services/geminiService';

interface MealsProps {
  logs: FoodLog[];
  setLogs: React.Dispatch<React.SetStateAction<FoodLog[]>>;
  selectedDate: string;
  onDateChange: (date: string) => void;
}

interface DraftItem {
  id: string;
  name: string;
  calories: number; 
  protein: number;
  carbs: number;
  fats: number;
  quantity: number;
  unitLabel: string;
  unitValue: number;
}

const Meals: React.FC<MealsProps> = ({ logs, setLogs, selectedDate, onDateChange }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [draftItems, setDraftItems] = useState<DraftItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isManualEntry, setIsManualEntry] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [isException, setIsException] = useState(false);
  const [openUnitMenuId, setOpenUnitMenuId] = useState<string | null>(null);
  
  const [manualName, setManualName] = useState('');
  const [manualCals, setManualCals] = useState('');
  const [manualPro, setManualPro] = useState('');

  const [hungerBefore, setHungerBefore] = useState<number>(0); 
  const [fullnessAfter, setFullnessAfter] = useState<number>(0);
  const [showCamera, setShowCamera] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeMealType, setActiveMealType] = useState<MealType>('ארוחת בוקר');

  const dailyLogs = logs.filter(l => l.date === selectedDate);
  const totalMacros = dailyLogs.reduce((acc, l) => ({
    cals: acc.cals + l.calories, pro: acc.pro + l.protein, carb: acc.carb + l.carbs, fat: acc.fat + l.fats
  }), { cals: 0, pro: 0, carb: 0, fat: 0 });

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.length >= 2 && isSearching) {
        setSearchLoading(true);
        try {
          const dbHits = ISRAELI_FOOD_DB.filter(f => f.name.includes(searchQuery));
          const aiResults = await searchFood(searchQuery);
          setSuggestions([...dbHits, ...aiResults].slice(0, 8));
        } catch (e) { console.error(e); } finally { setSearchLoading(false); }
      } else { setSuggestions([]); }
    }, 600);
    return () => clearTimeout(timer);
  }, [searchQuery, isSearching]);

  useEffect(() => {
    if (isAdding) {
      const existingItemsInMeal = dailyLogs.filter(l => l.type === activeMealType);
      if (existingItemsInMeal.length === 0 && draftItems.length === 0) {
        setHungerBefore(0);
        setFullnessAfter(0);
      } else if (existingItemsInMeal.length > 0) {
        setHungerBefore(existingItemsInMeal[0].hungerBefore || 0);
        setFullnessAfter(existingItemsInMeal[0].fullnessAfter || 0);
      }
    }
  }, [isAdding, activeMealType, dailyLogs, draftItems.length]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      ctx?.drawImage(videoRef.current, 0, 0);
      const base64 = canvasRef.current.toDataURL('image/jpeg').split(',')[1];
      analyzeMealImage(base64);
      if (videoRef.current.srcObject) (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      setShowCamera(false);
    }
  };

  const analyzeMealImage = async (base64: string) => {
    setLoading(true);
    try {
      const result = await analyzeFoodImage(base64);
      setDraftItems([...draftItems, {
        id: Math.random().toString(36).substr(2, 9),
        name: result.name, calories: result.calories, protein: result.protein, carbs: result.carbs, fats: result.fats,
        quantity: 1, unitLabel: 'יחידה', unitValue: 100
      }]);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const saveMeal = () => {
    if(draftItems.length === 0) return;
    const newLogs: FoodLog[] = draftItems.map(item => {
      const ratio = (item.quantity * item.unitValue) / 100;
      return {
        id: Math.random().toString(36).substr(2, 9),
        date: selectedDate,
        time: new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }),
        type: activeMealType,
        name: item.name,
        calories: Math.round(item.calories * ratio),
        protein: Math.round(item.protein * ratio),
        carbs: Math.round(item.carbs * ratio),
        fats: Math.round(item.fats * ratio),
        hungerBefore, fullnessAfter,
        quantity: item.quantity,
        unit: item.unitLabel,
        isException
      };
    });
    setLogs([...newLogs, ...logs]);
    setIsAdding(false); setDraftItems([]); setIsException(false);
  };

  const handleEditItem = (id: string) => {
    const log = logs.find(l => l.id === id);
    if (!log) return;
    const newName = prompt('שינוי שם הפריט:', log.name);
    if (newName === null) return;
    const newQtyStr = prompt('שינוי כמות:', log.quantity.toString());
    if (newQtyStr !== null) {
      const q = parseFloat(newQtyStr);
      if (!isNaN(q)) {
         const oldQty = log.quantity;
         setLogs(prev => prev.map(l => l.id === id ? { 
            ...l, name: newName, quantity: q, 
            calories: Math.round((l.calories / oldQty) * q),
            protein: Math.round((l.protein / oldQty) * q),
            carbs: Math.round((l.carbs / oldQty) * q),
            fats: Math.round((l.fats / oldQty) * q)
         } : l));
      }
    }
  };

  const deleteEntireMeal = () => {
    if (confirm('בטוחה שאת רוצה למחוק את כל הארוחה הזו?')) {
      setLogs(prev => prev.filter(l => !(l.date === selectedDate && l.type === activeMealType)));
      setIsAdding(false);
      setDraftItems([]);
    }
  };

  const updateDraftQty = (id: string, delta: number) => {
    setDraftItems(prev => prev.map(di => {
      if (di.id === id) {
        const step = di.unitLabel === 'גרם' ? 50 : 1;
        return { ...di, quantity: Math.max(0, di.quantity + (delta * step)) };
      }
      return di;
    }));
  };

  const selectUnit = (itemId: string, unit: typeof FOOD_UNITS[0]) => {
    setDraftItems(prev => prev.map(di => {
      if (di.id === itemId) {
        return { ...di, unitLabel: unit.label, unitValue: unit.value, quantity: unit.label === 'גרם' ? 100 : 1 };
      }
      return di;
    }));
    setOpenUnitMenuId(null);
  };

  return (
    <div className="p-6 space-y-6 max-w-lg mx-auto pb-32" dir="rtl">
      <div className="flex justify-between items-center bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex-row-reverse">
         <button onClick={() => {
            const d = new Date(selectedDate); d.setDate(d.getDate() - 1);
            onDateChange(d.toISOString().split('T')[0]);
         }} className="p-2 bg-slate-50 rounded-xl hover:bg-slate-100"><ChevronRight size={20}/></button>
         <h2 className="text-xl font-black text-right">{new Date(selectedDate).toLocaleDateString('he-IL', { month: 'long', day: 'numeric' })}</h2>
         <button onClick={() => {
            const d = new Date(selectedDate); d.setDate(d.getDate() + 1);
            onDateChange(d.toISOString().split('T')[0]);
         }} className="p-2 bg-slate-50 rounded-xl hover:bg-slate-100"><ChevronLeft size={20}/></button>
      </div>

      <div className="glass p-6 rounded-[32px] border border-slate-200 shadow-inner bg-white/50 grid grid-cols-4 gap-2 text-center">
         <SummaryBox val={totalMacros.cals} label="קק״ל" color="text-emerald-500" />
         <SummaryBox val={totalMacros.pro} label="חלבון" color="text-blue-500" />
         <SummaryBox val={totalMacros.carb} label="פחמימה" color="text-orange-500" />
         <SummaryBox val={totalMacros.fat} label="שומן" color="text-yellow-500" />
      </div>

      {isAdding ? (
        <div className="glass p-6 rounded-[32px] border border-emerald-500/20 space-y-6 bg-white shadow-2xl animate-in zoom-in">
          <div className="flex justify-between items-center flex-row-reverse">
            <h3 className="font-black text-lg text-right">תיעוד {activeMealType}</h3>
            <button onClick={() => setIsAdding(false)} className="p-1 hover:bg-slate-100 rounded-lg transition-colors"><X size={24}/></button>
          </div>
          <div className="space-y-4">
            {draftItems.map(item => (
              <div key={item.id} className="p-4 bg-slate-50 rounded-2xl flex flex-col gap-3 border border-slate-100 shadow-sm relative">
                <div className="flex justify-between items-center flex-row-reverse">
                  <span className="font-black text-sm text-right">{item.name}</span>
                  <button onClick={() => setDraftItems(draftItems.filter(i => i.id !== item.id))} className="text-red-400 p-1 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={16}/></button>
                </div>
                <div className="flex items-center gap-2 flex-row-reverse">
                  <div className="flex items-center bg-white rounded-xl border p-1 shadow-inner gap-3 flex-row-reverse">
                     <button onClick={() => updateDraftQty(item.id, 1)} className="p-2 text-emerald-500 hover:text-emerald-700 active:scale-90 transition-all"><Plus size={16}/></button>
                     <div className="flex items-center justify-center">
                        <input 
                          type="number" 
                          className="w-16 bg-transparent text-center font-black text-lg outline-none" 
                          value={item.quantity} 
                          onChange={(e) => {
                             const v = parseFloat(e.target.value);
                             if(!isNaN(v)) setDraftItems(prev => prev.map(di => di.id === item.id ? {...di, quantity: v} : di));
                          }}
                        />
                     </div>
                     <button onClick={() => updateDraftQty(item.id, -1)} className="p-2 text-slate-400 hover:text-slate-700 active:scale-90 transition-all"><Minus size={16}/></button>
                  </div>
                  <div className="relative flex-1">
                    <button 
                      onClick={() => setOpenUnitMenuId(openUnitMenuId === item.id ? null : item.id)}
                      className="w-full flex items-center justify-between p-3 bg-white rounded-xl border text-[10px] font-black uppercase text-slate-500 hover:bg-slate-50 transition-all flex-row-reverse"
                    >
                      <span className="text-right flex-1">{item.unitLabel}</span>
                      <ChevronDown size={14} className={`transition-transform duration-200 ${openUnitMenuId === item.id ? 'rotate-180' : ''}`} />
                    </button>
                    {openUnitMenuId === item.id && (
                      <div className="absolute top-12 left-0 right-0 z-50 bg-white border rounded-xl shadow-2xl p-2 animate-in fade-in slide-in-from-top-1">
                        {FOOD_UNITS.map(u => (
                          <button 
                            key={u.label} 
                            onClick={() => selectUnit(item.id, u)}
                            className="w-full p-2 text-right text-xs font-bold hover:bg-emerald-50 rounded-lg border-b last:border-0 transition-colors"
                          >
                            {u.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <div className="relative">
               <div className="flex gap-2 flex-row-reverse">
                  <input className="flex-1 p-4 bg-slate-50 rounded-2xl text-right font-bold border outline-none focus:border-emerald-500 shadow-sm" placeholder="חפשי פריט..." value={searchQuery} onChange={e => { setSearchQuery(e.target.value); setIsSearching(true); }} />
                  <div className="p-4 bg-slate-100 rounded-2xl text-slate-400 shadow-sm"><Search size={20}/></div>
               </div>
               {isSearching && searchQuery.length >= 2 && (
                  <div className="absolute top-16 left-0 right-0 z-[100] bg-white rounded-2xl shadow-2xl border border-slate-100 p-2 space-y-1">
                     {searchLoading ? <p className="text-center py-2"><Loader2 className="animate-spin mx-auto text-emerald-500"/></p> : suggestions.map((s, i) => (
                        <button key={i} onClick={() => { setDraftItems([...draftItems, { ...s, id: Math.random().toString(36).substr(2,9), quantity: 100, unitLabel: 'גרם', unitValue: 1 }]); setIsSearching(false); setSearchQuery(''); }} className="w-full p-3 text-right hover:bg-emerald-50 rounded-xl font-bold border-b last:border-0 text-xs transition-colors">{s.name}</button>
                     ))}
                  </div>
               )}
            </div>
            <div className="grid grid-cols-2 gap-3 flex-row-reverse">
               <button onClick={() => setShowCamera(true)} className="p-4 bg-emerald-50 rounded-2xl flex items-center justify-center gap-2 text-emerald-600 font-black border border-emerald-200 hover:bg-emerald-100 transition-colors shadow-sm"><Camera size={20}/> AI צילום</button>
               <button onClick={() => setIsManualEntry(!isManualEntry)} className="p-4 bg-slate-50 rounded-2xl flex items-center justify-center gap-2 text-slate-600 font-black border hover:bg-slate-100 transition-colors shadow-sm"><Keyboard size={20}/> ידני</button>
            </div>
            {isManualEntry && (
               <div className="p-4 bg-slate-50 rounded-2xl space-y-3 border border-slate-100 shadow-inner">
                  <input className="w-full p-2 border rounded-xl text-right font-bold focus:border-emerald-500 outline-none" placeholder="שם הפריט" value={manualName} onChange={e => setManualName(e.target.value)} />
                  <div className="grid grid-cols-2 gap-2">
                     <input type="number" className="p-2 border rounded-xl text-center font-bold focus:border-emerald-500 outline-none" placeholder="קלוריות" value={manualCals} onChange={e => setManualCals(e.target.value)} />
                     <input type="number" className="p-2 border rounded-xl text-center font-bold focus:border-emerald-500 outline-none" placeholder="חלבון" value={manualPro} onChange={e => setManualPro(e.target.value)} />
                  </div>
                  <button onClick={() => { if(manualName && manualCals) { setDraftItems([...draftItems, { id: Math.random().toString(36).substr(2,9), name: manualName, calories: Number(manualCals), protein: Number(manualPro), carbs: 0, fats: 0, quantity: 100, unitLabel: 'גרם', unitValue: 1 }]); setIsManualEntry(false); setManualName(''); setManualCals(''); setManualPro(''); } }} className="w-full p-3 bg-emerald-600 text-white rounded-xl font-black shadow-md active:scale-95 transition-all">הוסיפי פריט</button>
               </div>
            )}
            <div className="p-4 border-t space-y-4">
               <ScalePicker label="רעב לפני" val={hungerBefore} onChange={setHungerBefore} emojis={['😫','😟','😐','😊','😋']} />
               <ScalePicker label="שובע אחרי" val={fullnessAfter} onChange={setFullnessAfter} emojis={['🤮','😟','😌','😊','😋']} />
               <button onClick={() => setIsException(!isException)} className={`w-full p-4 rounded-2xl flex items-center justify-between border-2 transition-all flex-row-reverse ${isException ? 'bg-red-50 border-red-500 text-red-600' : 'bg-slate-50 border-transparent text-slate-400'}`}>
                  <div className="flex items-center gap-2 flex-row-reverse">
                    <span className="font-black text-sm">סימון כחריגה מהתכנון</span>
                    {isException && <AlertCircle size={20}/>}
                  </div>
               </button>
            </div>
            <div className="space-y-3">
              <button onClick={saveMeal} className="w-full bg-emerald-600 p-5 rounded-3xl text-white font-black shadow-lg hover:bg-emerald-700 active:scale-95 transition-all">שמרי ארוחה מלאה</button>
              <button onClick={deleteEntireMeal} className="w-full p-3 text-red-500 font-bold hover:bg-red-50 rounded-2xl transition-all">מחיקת ארוחה שלמה</button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-10">
           {MEAL_TYPES.map(type => {
             const mealItems = dailyLogs.filter(l => l.type === type);
             const mealCals = mealItems.reduce((acc, l) => acc + l.calories, 0);
             const mealPro = mealItems.reduce((acc, l) => acc + l.protein, 0);

             return (
               <div key={type} className="space-y-3">
                  <div className="flex justify-between items-center px-2 flex-row-reverse">
                    <div className="flex items-center gap-2 flex-row-reverse">
                       <span className="text-xs font-black text-slate-800 uppercase tracking-widest text-right">{type}</span>
                       {mealItems.length > 0 && (
                          <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full shadow-sm">
                             {mealCals} קק"ל • {mealPro}ג' חלבון
                          </span>
                       )}
                    </div>
                    <button onClick={() => { setActiveMealType(type as MealType); setIsAdding(true); }} className="p-2 bg-emerald-500/10 text-emerald-600 rounded-xl hover:bg-emerald-500/20 transition-all shadow-sm">
                      {mealItems.length > 0 ? <Edit size={20}/> : <Plus size={20}/>}
                    </button>
                  </div>
                  {mealItems.length > 0 ? (
                    <div className={`space-y-3 p-4 rounded-[40px] border-2 shadow-sm transition-all flex flex-col ${mealItems[0].isException ? 'border-red-500 bg-red-50/50' : 'border-slate-50 bg-white'}`}>
                       <div className="flex justify-center gap-6 text-[10px] font-black text-emerald-600 bg-emerald-50/50 p-2 rounded-2xl flex-row-reverse">
                          <span className="text-right">רעב לפני: {mealItems[0].hungerBefore > 0 ? `${mealItems[0].hungerBefore}/10` : 'לא נבחר'}</span>
                          <span className="text-right">שובע אחרי: {mealItems[0].fullnessAfter > 0 ? `${mealItems[0].fullnessAfter}/10` : 'לא נבחר'}</span>
                       </div>
                       {mealItems.map(log => (
                        <div key={log.id} className="p-4 bg-slate-50/50 rounded-3xl flex justify-between items-center border border-slate-100 hover:bg-slate-100 transition-colors flex-row-reverse">
                          <div className="text-right flex-1 pr-4">
                            <h4 className="font-black text-sm">{log.name}</h4>
                            <div className="flex justify-end gap-3 text-[9px] font-black pt-1 flex-row-reverse">
                               <span className="text-blue-500 text-right pr-2 border-r last:border-0 border-slate-200">ח: {log.protein}ג'</span>
                               <span className="text-emerald-600 font-black text-right pr-2 border-r last:border-0 border-slate-200">🔥 {log.calories}</span>
                               <span className="text-slate-400 font-bold text-right">{log.quantity} {log.unit}</span>
                            </div>
                          </div>
                          <div className="flex gap-1 border-r pr-3 items-center flex-row-reverse border-slate-200">
                            <button onClick={() => setLogs(logs.filter(l => l.id !== log.id))} className="text-red-400 p-1 hover:bg-red-50 rounded-full transition-colors"><Trash2 size={16}/></button>
                            <button onClick={() => handleEditItem(log.id)} className="text-emerald-500 p-1 hover:bg-emerald-50 rounded-full transition-colors"><Edit size={16}/></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : <p className="text-center text-[10px] text-slate-300 font-bold uppercase py-6 border-2 border-dashed border-slate-100 rounded-[32px] tracking-widest text-right pr-8">אין תיעוד לארוחה זו</p>}
               </div>
             );
           })}
        </div>
      )}

      {showCamera && (
        <div className="fixed inset-0 z-[200] bg-black">
          <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
          <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-12">
            <button onClick={() => setShowCamera(false)} className="text-white p-4 glass rounded-full"><X size={32}/></button>
            <button onClick={capturePhoto} className="w-20 h-20 bg-white rounded-full border-8 border-slate-400/50 active:scale-95 transition-all" />
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}
    </div>
  );
};

const SummaryBox = ({ val, label, color }: any) => (
  <div>
    <p className={`text-lg font-black ${color}`}>{val}</p>
    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter text-center">{label}</p>
  </div>
);

const ScalePicker = ({ label, val, onChange, emojis }: any) => (
  <div className="space-y-2 text-right">
    <div className="flex justify-between items-center px-2 flex-row-reverse">
       <p className="text-[11px] font-black text-slate-800 text-right">{label}</p>
       <span className="text-[10px] font-bold text-slate-400 text-left">{val === 0 ? 'לא נבחר' : `${val}/10`}</span>
    </div>
    <div className="flex justify-between p-3 bg-white rounded-2xl border border-slate-100 shadow-inner flex-row-reverse">
       {emojis.map((e: string, i: number) => {
         const score = (i + 1) * 2;
         return (
           <button key={i} onClick={() => onChange(score)} className={`text-2xl transition-all hover:scale-110 active:scale-125 ${val === score ? 'scale-125 filter-none drop-shadow-md' : 'grayscale opacity-40'}`}>{e}</button>
         );
       })}
    </div>
  </div>
);

export default Meals;
