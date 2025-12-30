
import React from 'react';
import { APIMatch } from '../types';
import { LiveIcon, PlayIcon } from './Icons';

interface MatchCardProps {
  match: APIMatch;
  onClick: (match: APIMatch) => void;
  isLive?: boolean;
}

const MatchCard: React.FC<MatchCardProps> = ({ match, onClick, isLive }) => {
  const date = new Date(match.date);
  const formattedDate = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div 
      className="group bg-slate-800/40 hover:bg-slate-800 border border-slate-700/50 hover:border-indigo-500/50 rounded-2xl p-4 transition-all cursor-pointer overflow-hidden relative shadow-lg hover:shadow-indigo-500/10"
      onClick={() => onClick(match)}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] uppercase font-black tracking-[0.15em] text-indigo-400 px-2 py-1 bg-indigo-500/10 rounded-md border border-indigo-500/20">
          {match.category}
        </span>
        {isLive ? (
          <div className="flex items-center gap-2 bg-red-500/10 px-2 py-1 rounded-md border border-red-500/20">
            <LiveIcon className="w-2 h-2" />
            <span className="text-[10px] font-black text-red-500 uppercase animate-pulse">Live</span>
          </div>
        ) : (
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">{formattedDate} • {formattedTime}</span>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 py-2">
        <div className="flex-1 flex flex-col items-center gap-3 text-center">
          <div className="w-14 h-14 bg-slate-900/50 p-2 rounded-xl border border-slate-700/50 flex items-center justify-center group-hover:border-indigo-500/30 transition-colors">
            <img 
              src={match.teams?.home?.badge || `https://picsum.photos/seed/${match.teams?.home?.name}/100/100`} 
              alt={match.teams?.home?.name}
              className="max-w-full max-h-full object-contain filter drop-shadow-md group-hover:scale-110 transition-transform duration-300"
            />
          </div>
          <span className="text-xs font-bold line-clamp-1 text-slate-200">{match.teams?.home?.name || 'Home Team'}</span>
        </div>

        <div className="flex flex-col items-center justify-center">
          <div className="text-slate-700 text-[11px] font-black italic tracking-tighter opacity-50">VS</div>
        </div>

        <div className="flex-1 flex flex-col items-center gap-3 text-center">
          <div className="w-14 h-14 bg-slate-900/50 p-2 rounded-xl border border-slate-700/50 flex items-center justify-center group-hover:border-indigo-500/30 transition-colors">
            <img 
              src={match.teams?.away?.badge || `https://picsum.photos/seed/${match.teams?.away?.name}/100/100`} 
              alt={match.teams?.away?.name}
              className="max-w-full max-h-full object-contain filter drop-shadow-md group-hover:scale-110 transition-transform duration-300"
            />
          </div>
          <span className="text-xs font-bold line-clamp-1 text-slate-200">{match.teams?.away?.name || 'Away Team'}</span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-700/30 flex items-center justify-between">
        <p className="text-[11px] text-slate-500 font-bold line-clamp-1 max-w-[70%] uppercase tracking-tight">{match.title}</p>
        <div className="bg-indigo-600/10 p-1.5 rounded-lg text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 transform group-hover:rotate-12">
          <PlayIcon className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};

export default MatchCard;
