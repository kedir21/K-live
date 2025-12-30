import React from 'react';
import { APIMatch } from '../types';
import MatchCard from '../components/MatchCard';

interface LiveSpectrumProps {
    matches: APIMatch[];
}

const LiveSpectrum: React.FC<LiveSpectrumProps> = ({ matches }) => {
    const liveMatches = matches.filter(m => m.popular || Math.abs(m.date - Date.now()) < 10800000);

    return (
        <div className="p-10 animate-in fade-in duration-1000">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
                <div className="flex items-center gap-6">
                    <div className="w-5 h-5 bg-red-500 rounded-full animate-ping shadow-[0_0_20px_red]"></div>
                    <div>
                        <h1 className="text-6xl font-black text-white tracking-tighter leading-none">Live Spectrum</h1>
                        <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px] mt-4">Active Global Transmissions • High Priority Feeds</p>
                    </div>
                </div>
                <div className="flex bg-slate-900 border border-slate-800 p-2 rounded-2xl">
                    <div className="px-4 py-2 text-[10px] font-black uppercase text-indigo-400 border-r border-slate-800">{liveMatches.length} Nodes Online</div>
                    <div className="px-4 py-2 text-[10px] font-black uppercase text-slate-500">Latency: 14ms</div>
                </div>
            </header>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
                {liveMatches.map(match => (
                    <MatchCard key={match.id} match={match} onClick={(m) => window.location.hash = `match/${m.id}`} isLive={true} />
                ))}
                {liveMatches.length === 0 && (
                    <div className="col-span-full py-60 text-center bg-slate-900/20 rounded-[5rem] border-2 border-dashed border-slate-800/50">
                        <p className="text-slate-800 font-black uppercase tracking-[1em] text-lg select-none">Radio Silence</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LiveSpectrum;
