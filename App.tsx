
import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import MatchCard from './components/MatchCard';
import Player from './components/Player';
import { APIMatch, Sport, ViewMode, AppRoute } from './types';
import { apiService } from './services/api';
// Added PlayIcon to the icon imports to fix the "Cannot find name 'PlayIcon'" error in the news view.
import { TrophyIcon, ListIcon, CalendarIcon, LiveIcon, PlayIcon } from './components/Icons';
import Schedules from './pages/Schedules';
import LiveSpectrum from './pages/LiveSpectrum';
import Worldwire from './pages/Worldwire';
import ControlPanel from './pages/ControlPanel';

const App: React.FC = () => {
  const [sports, setSports] = useState<Sport[]>([]);
  const [matches, setMatches] = useState<APIMatch[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    return (localStorage.getItem('ls_viewMode') as ViewMode) || 'popular';
  });
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    return localStorage.getItem('ls_category') || 'all';
  });
  const [currentRoute, setCurrentRoute] = useState<AppRoute>('dashboard');
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // News states (using Grounded AI for content)
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsContent, setNewsContent] = useState<{ text: string; sources: any[] } | null>(null);

  useEffect(() => {
    localStorage.setItem('ls_viewMode', viewMode);
  }, [viewMode]);

  useEffect(() => {
    localStorage.setItem('ls_category', selectedCategory);
  }, [selectedCategory]);

  const fetchNews = async () => {
    if (newsContent) return;
    setNewsLoading(true);
    try {
      const res = await apiService.getAIAnalysis("Provide a professional briefing of the top 5 global sports headlines today. Cover football, basketball, and racing.");
      setNewsContent(res);
    } catch (err) {
      console.error('News Error:', err);
    } finally {
      setNewsLoading(false);
    }
  };

  const handleHashChange = useCallback(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash.startsWith('match/')) {
      setSelectedMatchId(hash.replace('match/', ''));
      setCurrentRoute('match-detail');
    } else if (hash === 'schedules') {
      setCurrentRoute('schedules');
      setSelectedMatchId(null);
    } else if (hash === 'live-tv') {
      setCurrentRoute('live-tv');
      setSelectedMatchId(null);
    } else if (hash === 'news') {
      setCurrentRoute('news');
      setSelectedMatchId(null);
      fetchNews();
    } else if (hash === 'control-panel') {
      setCurrentRoute('control-panel');
      setSelectedMatchId(null);
    } else {
      setCurrentRoute('dashboard');
      setSelectedMatchId(null);
    }
    // Smooth scroll to top on route change
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [newsContent]);

  useEffect(() => {
    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [handleHashChange]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let effectiveFilter: ViewMode = viewMode;
      // Page-specific overrides for match fetching
      if (currentRoute === 'live-tv') effectiveFilter = 'live';
      if (currentRoute === 'schedules') effectiveFilter = 'all';

      const [sportsData, matchesData] = await Promise.all([
        apiService.getSports(),
        apiService.getMatches(selectedCategory === 'all' ? undefined : selectedCategory, effectiveFilter)
      ]);

      setSports(Array.isArray(sportsData) ? sportsData : []);
      setMatches(Array.isArray(matchesData) ? matchesData : []);
    } catch (err) {
      setError('Broadcast link disrupted. Re-syncing grid...');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, viewMode, currentRoute]);

  useEffect(() => {
    if (currentRoute !== 'news' && currentRoute !== 'match-detail' && currentRoute !== 'control-panel') {
      fetchData();
    }
  }, [fetchData, currentRoute]);

  const filters: { id: ViewMode; label: string; icon: React.ReactNode }[] = [
    { id: 'popular', label: 'Trending', icon: <TrophyIcon className="w-4 h-4" /> },
    { id: 'live', label: 'Live Now', icon: <LiveIcon className="w-2 h-2" /> },
    { id: 'today', label: 'Today', icon: <CalendarIcon className="w-4 h-4" /> },
    { id: 'all', label: 'Browse All', icon: <ListIcon className="w-4 h-4" /> },
  ];

  const renderContent = () => {
    if (currentRoute === 'match-detail' && selectedMatchId) {
      return <Player matchId={selectedMatchId} onBack={() => window.location.hash = ''} />;
    }

    if (currentRoute === 'schedules') {
      return <Schedules matches={matches} onRefresh={fetchData} />;
    }

    if (currentRoute === 'live-tv') {
      return <LiveSpectrum matches={matches} />;
    }

    if (currentRoute === 'news') {
      return <Worldwire loading={newsLoading} content={newsContent} />;
    }

    if (currentRoute === 'control-panel') {
      return <ControlPanel />;
    }

    // Default View: Dashboard / Categories
    return (
      <div className="flex flex-col md:flex-row w-full min-h-screen animate-in fade-in duration-700">
        <aside className="w-full md:w-80 border-r border-slate-800 p-8 md:sticky md:top-16 h-auto md:h-[calc(100vh-64px)] overflow-y-auto space-y-16 bg-[#0b1120]/60 backdrop-blur-3xl">
          <div>
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 mb-8 px-2 select-none">Global Sectors</h2>
            <div className="space-y-2">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`w-full flex items-center justify-between px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${selectedCategory === 'all' ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/30 translate-x-1' : 'text-slate-500 hover:bg-slate-800/50 hover:text-slate-300'}`}
              >
                <span>The Stadium</span>
                {selectedCategory === 'all' && <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>}
              </button>
              {sports.map((sport) => (
                <button
                  key={sport.id}
                  onClick={() => setSelectedCategory(sport.id)}
                  className={`w-full flex items-center justify-between px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${selectedCategory === sport.id ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/30 translate-x-1' : 'text-slate-500 hover:bg-slate-800/50 hover:text-slate-300'}`}
                >
                  <span className="capitalize">{sport.name}</span>
                  {selectedCategory === sport.id && <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/40 p-8 rounded-[2.5rem] border border-slate-800/40 shadow-inner">
            <h3 className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500 mb-6 flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_10px_emerald]"></div>
              Infrastructure
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-tight">
                <span className="text-slate-600">Global Uptime</span>
                <span className="text-emerald-500 font-black tracking-widest">99.9%</span>
              </div>
              <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-tight">
                <span className="text-slate-600">Grid Load</span>
                <span className="text-emerald-500 font-black tracking-widest">Minimal</span>
              </div>
            </div>
          </div>
        </aside>

        <section className="flex-1 p-8 md:p-16">
          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-12 mb-20">
            <div>
              <p className="text-indigo-400 font-black uppercase tracking-[0.5em] text-[10px] mb-4">Real-Time Access Node</p>
              <h1 className="text-7xl font-black text-white tracking-tighter capitalize leading-none mb-4">
                {selectedCategory === 'all' ? 'The Arena' : `${selectedCategory}`}
              </h1>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2.5 bg-indigo-500/10 text-indigo-400 px-4 py-1.5 rounded-xl border border-indigo-500/20 shadow-xl shadow-indigo-500/5">
                  <TrophyIcon className="w-3.5 h-3.5" />
                  <span className="text-[11px] font-black uppercase tracking-widest">{viewMode}</span>
                </div>
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">{matches.length} Total Transmissions Found</p>
              </div>
            </div>
            <div className="flex bg-slate-900 border border-slate-800 p-2 rounded-[2.5rem] shadow-2xl self-start">
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setViewMode(filter.id)}
                  className={`flex items-center gap-3 px-8 py-4 rounded-[2rem] text-[11px] font-black uppercase tracking-widest transition-all ${viewMode === filter.id ? 'bg-indigo-600 text-white shadow-2xl scale-105' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'}`}
                >
                  {filter.icon}{filter.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
              {[...Array(12)].map((_, i) => <div key={i} className="bg-slate-900 border border-slate-800 animate-pulse rounded-[3rem] h-80 shadow-2xl"></div>)}
            </div>
          ) : matches.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10 animate-in fade-in duration-1000">
              {matches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  onClick={(m) => window.location.hash = `match/${m.id}`}
                  isLive={viewMode === 'live' || match.popular}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-64 bg-slate-900/10 rounded-[6rem] border-4 border-dashed border-slate-800/50">
              <div className="bg-slate-800/40 p-10 rounded-full mb-10"><TrophyIcon className="w-20 h-20 opacity-10 text-slate-500" /></div>
              <p className="text-4xl font-black text-slate-800 uppercase tracking-[0.5em] italic">Grid Clear</p>
              <button onClick={() => fetchData()} className="mt-12 text-[10px] font-black text-indigo-500 hover:text-indigo-400 uppercase tracking-[0.3em] border-b-4 border-indigo-500/20 pb-2 transition-all hover:border-indigo-500 hover:tracking-[0.5em]">Recalibrate Sensors</button>
            </div>
          )}
        </section>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050914] selection:bg-indigo-500 selection:text-white">
      <Navbar activeRoute={currentRoute} />
      <main className="flex-1 w-full max-w-[2000px] mx-auto">
        {renderContent()}
      </main>
      <footer className="border-t border-slate-900 bg-[#050914] p-24 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-16">
          <div className="flex items-center gap-8">
            <div className="bg-indigo-600 p-5 rounded-[2rem] shadow-2xl shadow-indigo-600/30"><TrophyIcon className="w-10 h-10 text-white" /></div>
            <div>
              <p className="text-3xl font-black text-white tracking-tighter uppercase leading-none">LiveSport Central</p>
              <p className="text-[10px] font-bold text-slate-700 uppercase tracking-[0.4em] mt-3">Advanced Broadcast Distribution Node v4.1.0</p>
            </div>
          </div>
          <div className="flex gap-16 text-[11px] font-black text-slate-600 uppercase tracking-[0.3em]">
            <a href="#" className="hover:text-indigo-400 transition-all hover:tracking-[0.4em]">Grid Specs</a>
            <a href="#" className="hover:text-indigo-400 transition-all hover:tracking-[0.4em]">Protocols</a>
            <a href="#" className="hover:text-indigo-400 transition-all hover:tracking-[0.4em]">Latency</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
