
import React from 'react';
import { X, Bell } from 'lucide-react';
import { Notification } from '../types';

interface NotificationsPageProps {
  notifications: Notification[];
  onClose: () => void;
}

const NotificationsPage: React.FC<NotificationsPageProps> = ({ notifications, onClose }) => {
  return (
    <div className="fixed inset-0 z-[200] bg-slate-50 flex flex-col animate-in slide-in-from-top duration-300">
      <header className="p-6 flex justify-between items-center bg-white border-b">
        <button onClick={onClose} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-all"><X size={24}/></button>
        <h2 className="text-xl font-black flex items-center gap-2">התראות <Bell size={20} className="text-emerald-500"/></h2>
      </header>
      
      <main className="flex-1 overflow-y-auto p-6 space-y-4">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full opacity-30">
            <Bell size={64}/>
            <p className="font-black mt-4">אין התראות חדשות</p>
          </div>
        ) : (
          notifications.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map(n => (
            <div key={n.id} className="text-right p-6 bg-white rounded-[32px] border border-slate-200 shadow-sm transition-all hover:scale-[1.01]">
              <div className="flex justify-between items-center mb-2">
                 <span className="text-[10px] text-slate-400 font-bold">{new Date(n.timestamp).toLocaleString('he-IL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                 <h4 className="font-black text-emerald-600">{n.title}</h4>
              </div>
              <p className="text-sm text-slate-600 font-bold leading-relaxed">{n.message}</p>
            </div>
          ))
        )}
      </main>
    </div>
  );
};

export default NotificationsPage;
