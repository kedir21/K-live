
import React from 'react';
import { TrophyIcon } from './Icons';

interface NavbarProps {
  activeRoute?: string;
}

const Navbar: React.FC<NavbarProps> = ({ activeRoute }) => {
  return (
    <nav className="sticky top-0 z-50 bg-[#050914]/80 backdrop-blur-2xl border-b border-slate-900 px-6 py-4 sm:px-10">
      <div className="max-w-[2000px] mx-auto flex items-center justify-between">
        <div
          className="flex items-center gap-4 cursor-pointer group"
          onClick={() => window.location.hash = ''}
        >
          <div className="bg-indigo-600 p-2.5 rounded-xl group-hover:bg-indigo-500 transition-all transform group-hover:rotate-6 shadow-xl shadow-indigo-600/20">
            <TrophyIcon className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-black tracking-tighter bg-gradient-to-r from-white to-indigo-400 bg-clip-text text-transparent uppercase">
            LiveSport
          </span>
        </div>

        <div className="hidden lg:flex items-center gap-10 text-[11px] font-black uppercase tracking-[0.2em]">
          <a
            href="#schedules"
            className={`transition-all hover:text-white ${activeRoute === 'schedules' ? 'text-indigo-400 border-b-2 border-indigo-400 pb-1' : 'text-slate-500'}`}
          >
            Schedules
          </a>
          <a
            href="#live-tv"
            className={`transition-all hover:text-white ${activeRoute === 'live-tv' ? 'text-indigo-400 border-b-2 border-indigo-400 pb-1' : 'text-slate-500'}`}
          >
            Live Spectrum
          </a>
          <a
            href="#news"
            className={`transition-all hover:text-white ${activeRoute === 'news' ? 'text-indigo-400 border-b-2 border-indigo-400 pb-1' : 'text-slate-500'}`}
          >
            Worldwire
          </a>
        </div>

        <div className="flex items-center gap-6">
          <button
            onClick={() => window.location.hash = 'control-panel'}
            className="hidden sm:block bg-slate-900 hover:bg-slate-800 text-white px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border border-slate-800 shadow-2xl hover:border-indigo-500/50 hover:shadow-indigo-500/10">
            Control Panel
          </button>
          <div
            onClick={() => window.location.hash = 'control-panel'}
            className="w-10 h-10 bg-indigo-600/10 border border-indigo-500/20 rounded-full flex items-center justify-center cursor-pointer hover:bg-indigo-600/20 transition-all">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
