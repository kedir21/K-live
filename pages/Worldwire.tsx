import React from 'react';
import { TrophyIcon, PlayIcon } from '../components/Icons';

interface WorldwireProps {
    loading: boolean;
    content: { text: string; sources: any[] } | null;
}

const Worldwire: React.FC<WorldwireProps> = ({ loading, content }) => {
    return (
        <div className="p-10 max-w-5xl mx-auto animate-in fade-in duration-1000">
            <header className="mb-16">
                <h1 className="text-6xl font-black text-white tracking-tighter mb-4">World Sportswire</h1>
                <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">Real-Time Intelligence Hub • Global Summary</p>
            </header>
            {loading ? (
                <div className="space-y-10">
                    {[1, 2, 3, 4].map(i => <div key={i} className="bg-slate-900 border border-slate-800 h-56 animate-pulse rounded-[3rem]"></div>)}
                </div>
            ) : content ? (
                <div className="space-y-12">
                    <div className="bg-gradient-to-br from-indigo-900/40 via-indigo-950/20 to-slate-950 border border-indigo-500/20 p-16 rounded-[4rem] shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                            <TrophyIcon className="w-48 h-48" />
                        </div>
                        <div className="relative z-10">
                            <p className="text-3xl leading-relaxed text-slate-100 whitespace-pre-line font-black tracking-tight italic drop-shadow-xl">
                                "{content.text}"
                            </p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {content.sources.map((s, i) => s.web && (
                            <a key={i} href={s.web.uri} target="_blank" rel="noreferrer" className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] hover:bg-indigo-600 hover:border-indigo-500 group transition-all transform hover:-translate-y-2">
                                <p className="text-[9px] font-black uppercase text-indigo-400 group-hover:text-indigo-200 mb-3 tracking-widest">Verified Signal</p>
                                <p className="text-base font-black text-white group-hover:text-white line-clamp-3 leading-tight">{s.web.title}</p>
                                <div className="mt-6 flex justify-end">
                                    <PlayIcon className="w-5 h-5 text-slate-700 group-hover:text-white transition-colors" />
                                </div>
                            </a>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="text-center py-40">
                    <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent animate-spin rounded-full mx-auto mb-8"></div>
                    <p className="text-slate-600 font-black uppercase tracking-widest text-[10px]">Scraping Satellite Networks...</p>
                </div>
            )}
        </div>
    );
};

export default Worldwire;
