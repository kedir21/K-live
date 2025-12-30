import React from 'react';
import { APIMatch } from '../types';
import { ListIcon, CalendarIcon } from '../components/Icons';

interface SchedulesProps {
  matches: APIMatch[];
  onRefresh: () => void;
}

const Schedules: React.FC<SchedulesProps> = ({ matches, onRefresh }) => {
  const futureMatches = matches.filter(m => m.date > Date.now());

  return (
    <div className="p-10 max-w-6xl mx-auto animate-in fade-in duration-1000">
      <div className="flex items-center justify-between mb-16">
        <div>
          <h1 className="text-6xl font-black text-white tracking-tighter mb-4">Event Timeline</h1>
          <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-xs">Future High-Stakes Broadcasts</p>
        </div>
        <button onClick={onRefresh} className="p-4 bg-slate-800 rounded-full hover:bg-slate-700 transition-colors">
           <ListIcon className="w-6 h-6" />
        </button>
      </div>
      <div className="space-y-6">
        {futureMatches.length > 0 ? (
          futureMatches.map(match => (
            <div key={match.id} className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem] flex flex-col md:flex-row justify-between items-center gap-8 hover:border-indigo-500/40 transition-all group hover:shadow-2xl hover:shadow-indigo-500/5">
              <div className="flex items-center gap-10 text-center md:text-left">
                <div className="w-20 h-20 bg-slate-800 rounded-[2rem] p-4 border border-slate-700/50 shadow-2xl transition-transform group-hover:scale-110">
                  <img src={match.teams?.home?.badge || `https://picsum.photos/seed/${match.teams?.home?.name}/128/128`} className="w-full h-full object-contain filter drop-shadow-lg" alt="" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-indigo-400 tracking-[0.2em] mb-2">{match.category}</p>
                  <h3 className="text-2xl font-black text-white mb-2 tracking-tight group-hover:text-indigo-400 transition-colors">{match.title}</h3>
                  <div className="flex items-center gap-4 text-sm font-bold text-slate-500">
                    <div className="flex items-center gap-2"><CalendarIcon className="w-4 h-4" /> {new Date(match.date).toLocaleDateString()}</div>
                    <div className="text-slate-700">•</div>
                    <div className="text-indigo-500/80">{new Date(match.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => window.location.hash = `match/${match.id}`} 
                className="w-full md:w-auto bg-slate-800 hover:bg-indigo-600 px-10 py-5 rounded-[2rem] text-xs font-black uppercase tracking-[0.2em] transition-all text-white border border-slate-700 hover:border-indigo-500 shadow-xl"
              >
                Set Reminder
              </button>
            </div>
          ))
        ) : (
          <div className="text-center py-40 bg-slate-900/40 rounded-[4rem] border-2 border-dashed border-slate-800">
            <CalendarIcon className="w-16 h-16 mx-auto mb-8 opacity-5" />
            <p className="text-slate-600 font-black uppercase tracking-[0.5em] text-sm italic">Chronology Clear • No Upcoming Events</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Schedules;
