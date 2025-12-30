import React from 'react';
import { TrophyIcon } from '../components/Icons';

const ControlPanel: React.FC = () => {
    return (
        <div className="p-10 max-w-6xl mx-auto animate-in fade-in duration-1000">
            <header className="mb-16">
                <h1 className="text-6xl font-black text-white tracking-tighter mb-4">Command Center</h1>
                <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">System Configuration • User Protocols</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {/* System Diagnostics */}
                <div className="bg-slate-900/50 border border-slate-800 p-10 rounded-[3rem] space-y-8 backdrop-blur-xl">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-indigo-600/20 rounded-2xl"><TrophyIcon className="w-6 h-6 text-indigo-400" /></div>
                        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white">System Diagnostics</h3>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                                <span>Bandwidth Usage</span>
                                <span className="text-indigo-400">2.4 GB/s</span>
                            </div>
                            <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-600 w-3/4 animate-pulse"></div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                                <span>Encryption Strength</span>
                                <span className="text-emerald-500">256-bit AES</span>
                            </div>
                            <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 w-full"></div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                                <span>Node Latency</span>
                                <span className="text-amber-500">42ms</span>
                            </div>
                            <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
                                <div className="h-full bg-amber-500 w-1/4"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* User Settings */}
                <div className="space-y-6">
                    <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] flex items-center justify-between group hover:border-indigo-500/50 transition-all cursor-pointer">
                        <div>
                            <h4 className="text-white font-black uppercase tracking-tight text-lg mb-2">Notifications</h4>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Alerts for subscribed matches</p>
                        </div>
                        <div className="w-14 h-8 bg-indigo-600 rounded-full relative">
                            <div className="absolute right-1 top-1 w-6 h-6 bg-white rounded-full shadow-lg"></div>
                        </div>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] flex items-center justify-between group hover:border-indigo-500/50 transition-all cursor-pointer">
                        <div>
                            <h4 className="text-white font-black uppercase tracking-tight text-lg mb-2">Data Saver</h4>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Limit high-res streams</p>
                        </div>
                        <div className="w-14 h-8 bg-slate-800 rounded-full relative">
                            <div className="absolute left-1 top-1 w-6 h-6 bg-slate-600 rounded-full shadow-lg"></div>
                        </div>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] flex items-center justify-between group hover:border-indigo-500/50 transition-all cursor-pointer">
                        <div>
                            <h4 className="text-white font-black uppercase tracking-tight text-lg mb-2">Region Lock</h4>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Auto-connect via VPN</p>
                        </div>
                        <div className="w-14 h-8 bg-slate-800 rounded-full relative">
                            <div className="absolute left-1 top-1 w-6 h-6 bg-slate-600 rounded-full shadow-lg"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ControlPanel;
