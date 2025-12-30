
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { MatchDetail, Stream } from '../types';
import { apiService } from '../services/api';
import { LiveIcon, TrophyIcon, CalendarIcon, PlayIcon } from './Icons';

interface PlayerProps {
  matchId: string;
  onBack: () => void;
}

const Player: React.FC<PlayerProps> = ({ matchId, onBack }) => {
  const [detail, setDetail] = useState<MatchDetail | null>(null);
  const [selectedStream, setSelectedStream] = useState<Stream | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; type: 'network' | 'api' | 'empty' | 'generic' } | null>(null);
  const [isScheduled, setIsScheduled] = useState(false);
  const [adShieldActive, setAdShieldActive] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const fetchDetail = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setIsScheduled(false);

      const data = await apiService.getMatchDetail(matchId);

      const now = Date.now();
      if (!data || !data.sources || data.sources.length === 0) {
        setDetail(data);
        if (data && data.date > now) {
          setIsScheduled(true);
        } else {
          setError({
            message: "This broadcast node has gone offline. The event may have concluded or the satellite link was severed.",
            type: 'empty'
          });
        }
        setLoading(false);
        return;
      }

      setDetail(data);
      setDetail(data);
      const hdStream = data.sources.find(s => s.hd);
      const newStream = hdStream || data.sources[0];
      setSelectedStream(newStream);
      setAdShieldActive(true); // Reset shield when stream changes
    } catch (err: any) {
      console.error('Player load error:', err);

      let errorType: 'network' | 'api' | 'generic' = 'generic';
      let errorMessage = 'The broadcast interface encountered a synchronization error.';

      if (err.message?.includes('Failed to fetch') || !navigator.onLine) {
        errorType = 'network';
        errorMessage = 'Uplink failure. Please verify your connection or DNS configuration (Cloudflare 1.1.1.1 is recommended).';
      } else if (err.message?.includes('404') || err.message?.includes('Failed to fetch match detail')) {
        errorType = 'api';
        errorMessage = 'Resource not found. This match ID may have expired from our active grid.';
      }

      setError({ message: errorMessage, type: errorType });
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const handleOpenExternal = () => {
    if (selectedStream) {
      window.open(selectedStream.embedUrl, '_blank', 'noopener,noreferrer');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] w-full bg-slate-900/40 rounded-[3rem] border border-slate-800 animate-pulse">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <TrophyIcon className="w-8 h-8 text-indigo-400 opacity-50" />
          </div>
        </div>
        <div className="mt-10 text-center">
          <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px] mb-2">Syncing Signal...</p>
          <p className="text-slate-600 text-[9px] font-bold uppercase tracking-widest">Establishing secure node tunnel</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-16 text-center w-full bg-slate-900/50 rounded-[4rem] border border-slate-800 backdrop-blur-3xl animate-in fade-in zoom-in-95 duration-500 shadow-2xl">
        <div className="bg-red-500/10 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-10 border border-red-500/20 shadow-[0_0_40px_rgba(239,68,68,0.15)]">
          <svg className="w-12 h-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-3xl font-black text-white mb-6 uppercase tracking-tight">
          {error.type === 'network' ? 'Network Disruption' : error.type === 'api' ? 'Node Unavailable' : 'Signal Lost'}
        </h2>
        <p className="text-slate-400 mb-12 max-w-lg mx-auto text-base font-medium leading-relaxed">
          {error.message}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <button
            onClick={fetchDetail}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white px-12 py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] transition-all transform hover:scale-105 active:scale-95 shadow-2xl shadow-indigo-600/30"
          >
            Retry Connection
          </button>
          <button
            onClick={onBack}
            className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-slate-300 px-12 py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] transition-all border border-slate-700/50"
          >
            Return to Arena
          </button>
        </div>
        <div className="mt-12 p-8 bg-slate-950/50 rounded-3xl border border-slate-800/50 max-w-md mx-auto">
          <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.3em] mb-4">Troubleshooting Protocol</p>
          <ul className="text-[11px] text-slate-500 font-bold space-y-2 text-left list-disc pl-5">
            <li>Ensure Ad-Blockers are disabled for this node</li>
            <li>Use <span className="text-indigo-400">1.1.1.1</span> or <span className="text-indigo-400">8.8.8.8</span> DNS</li>
            <li>Some streams are regional; a secure tunnel (VPN) may be required</li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto space-y-10 px-6 py-10 w-full animate-in fade-in slide-in-from-bottom-8 duration-1000">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="flex items-center gap-8">
          <button
            onClick={onBack}
            className="p-5 bg-slate-900/90 hover:bg-indigo-600 text-slate-300 hover:text-white rounded-[2rem] transition-all border border-slate-800 shadow-xl group"
          >
            <svg className="w-7 h-7 transform group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <div className="flex items-center gap-4 mb-3">
              <span className="text-[11px] bg-indigo-600 text-white px-4 py-1.5 rounded-full uppercase font-black tracking-[0.2em] shadow-lg shadow-indigo-600/20">{detail?.category}</span>
              {!isScheduled && (
                <div className="flex items-center gap-2.5 bg-red-500/10 text-red-500 px-4 py-1.5 rounded-full border border-red-500/20 shadow-lg shadow-red-500/5">
                  <LiveIcon className="w-2.5 h-2.5" />
                  <span className="text-[11px] font-black uppercase tracking-widest animate-pulse">Live Link</span>
                </div>
              )}
            </div>
            <h1 className="text-4xl lg:text-5xl font-black text-white tracking-tighter leading-none">{detail?.title}</h1>
          </div>
        </div>

        {selectedStream && (
          <button
            onClick={handleOpenExternal}
            className="flex items-center gap-3 bg-slate-800 hover:bg-slate-700 text-slate-300 px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-slate-700 shadow-lg transition-all"
          >
            <PlayIcon className="w-4 h-4" />
            Watch in External Node
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start">
        <div className="xl:col-span-8 space-y-10">
          <div className="relative aspect-video bg-black rounded-[4rem] overflow-hidden border border-slate-800 shadow-[0_0_100px_rgba(0,0,0,0.5)] group">
            {selectedStream ? (
              <div className="w-full h-full relative">
                <iframe
                  ref={iframeRef}
                  src={selectedStream.embedUrl}
                  className="absolute inset-0 w-full h-full"
                  allowFullScreen
                  frameBorder="0"
                  title={`${detail?.title} HQ Stream`}
                  referrerPolicy="no-referrer"
                  allow="autoplay; fullscreen; picture-in-picture; encrypted-media; accelerometer; gyroscope; volume; clipboard-write; microphone; camera"
                />

                {/* Manual Ad Shield Overlay */}
                {adShieldActive && (
                  <div
                    onClick={() => setAdShieldActive(false)}
                    className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center cursor-pointer group transition-all"
                  >
                    <div className="w-24 h-24 bg-indigo-600 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(79,70,229,0.5)] group-hover:scale-110 transition-transform">
                      <PlayIcon className="w-10 h-10 text-white ml-2" />
                    </div>
                    <p className="mt-8 text-white font-black uppercase tracking-[0.3em] text-sm">Click to Initialize Stream</p>
                    <p className="mt-2 text-indigo-400 text-[10px] font-bold uppercase tracking-widest">Secure Handshake Protocol</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-600 bg-slate-950 p-16 text-center">
                <div className="bg-slate-900 p-10 rounded-full mb-10 border border-slate-800 shadow-inner"><CalendarIcon className="w-20 h-20 opacity-20" /></div>
                <h3 className="text-3xl font-black text-slate-400 mb-4 uppercase tracking-tight">{isScheduled ? 'Broadcast Pending' : 'Scan in Progress'}</h3>
                <p className="text-xs font-black text-slate-700 uppercase tracking-[0.4em] max-w-sm leading-relaxed">
                  {isScheduled ? `Transmission scheduled for ${new Date(detail!.date).toLocaleString()}` : 'Initializing satellite downlink... please hold connection.'}
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-900/50 border border-slate-800/50 rounded-[3rem] p-10 backdrop-blur-xl shadow-inner group">
              <div className="flex items-center justify-around gap-10">
                <div className="flex flex-col items-center gap-6 group">
                  <div className="w-24 h-24 bg-slate-950 rounded-[2.5rem] p-5 border border-slate-800 shadow-2xl transition-all group-hover:scale-110 group-hover:rotate-3 duration-500">
                    <img src={detail?.teams?.home?.badge || `https://picsum.photos/seed/${detail?.teams?.home?.name}/200/200`} className="w-full h-full object-contain filter drop-shadow-2xl" alt="" />
                  </div>
                  <span className="text-sm font-black text-white uppercase tracking-widest text-center">{detail?.teams?.home?.name || 'Home'}</span>
                </div>
                <div className="text-5xl font-black italic text-slate-800/50 group-hover:text-indigo-500/30 transition-colors select-none">VS</div>
                <div className="flex flex-col items-center gap-6 group">
                  <div className="w-24 h-24 bg-slate-950 rounded-[2.5rem] p-5 border border-slate-800 shadow-2xl transition-all group-hover:scale-110 group-hover:-rotate-3 duration-500">
                    <img src={detail?.teams?.away?.badge || `https://picsum.photos/seed/${detail?.teams?.away?.name}/200/200`} className="w-full h-full object-contain filter drop-shadow-2xl" alt="" />
                  </div>
                  <span className="text-sm font-black text-white uppercase tracking-widest text-center">{detail?.teams?.away?.name || 'Away'}</span>
                </div>
              </div>
            </div>

            <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-[3rem] p-10 backdrop-blur-sm flex flex-col justify-center">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-indigo-500/20 rounded-2xl"><TrophyIcon className="w-6 h-6 text-indigo-400" /></div>
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-indigo-300">Signal Intelligence</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-bold uppercase tracking-tight">
                This stream is encrypted at source. If you experience visual artifacting or a blank display, the node may be restricted by your ISP. <span className="text-indigo-400">DNS flushing</span> or switching to node <span className="text-indigo-400">1.1.1.1</span> usually resolves synchronization issues.
              </p>
            </div>
          </div>
        </div>

        <div className="xl:col-span-4 space-y-10">
          <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 shadow-2xl">
            <div className="flex items-center justify-between mb-10">
              <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-500">Transmission Grid</h3>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_#10b981]"></div>
                <span className="text-[10px] font-black text-emerald-500/80 uppercase tracking-widest">Global Core Online</span>
              </div>
            </div>

            <div className="space-y-4">
              {detail?.sources.map((stream, idx) => {
                const isActive = selectedStream?.id === stream.id;
                // Simulated status based on HD and index
                const isStable = stream.hd || idx % 2 === 0;

                return (
                  <button
                    key={stream.id || idx}
                    onClick={() => setSelectedStream(stream)}
                    className={`w-full text-left p-6 rounded-3xl border-2 transition-all duration-500 relative overflow-hidden group ${isActive ? 'bg-indigo-600 border-indigo-400 text-white shadow-2xl shadow-indigo-600/30 -translate-y-1' : 'bg-slate-950/50 border-slate-800 text-slate-500 hover:border-slate-600 hover:bg-slate-900'}`}
                  >
                    <div className="relative z-10 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-3 h-3 rounded-full ${isStable ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-amber-500 shadow-[0_0_8px_#f59e0b]'}`}></div>
                        <div>
                          <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isActive ? 'text-indigo-200' : 'text-slate-600'}`}>
                            Node {idx + 1} • {stream.source}
                          </p>
                          <p className="text-sm font-black flex items-center gap-2">
                            {stream.language || 'Global Audio'}
                            {stream.hd && <span className={`px-2 py-0.5 rounded text-[9px] font-black border ${isActive ? 'bg-white/20 border-white/30 text-white' : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'}`}>1080p</span>}
                          </p>
                        </div>
                      </div>
                      <div className={`transition-all duration-500 ${isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-50 group-hover:opacity-100 group-hover:scale-75'}`}>
                        <div className="p-2 bg-white/10 rounded-xl"><PlayIcon className="w-4 h-4" /></div>
                      </div>
                    </div>
                  </button>
                );
              })}

              {(!detail?.sources || detail.sources.length === 0) && (
                <div className="py-12 text-center bg-slate-950/30 rounded-3xl border border-dashed border-slate-800">
                  <p className="text-[10px] text-slate-700 font-black uppercase tracking-[0.4em] italic">No active downlink detected</p>
                </div>
              )}
            </div>

            <div className="mt-10 pt-10 border-t border-slate-800/50">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-600">
                <span>Downlink Strength</span>
                <span className="text-indigo-400">Extreme</span>
              </div>
              <div className="mt-4 h-1.5 w-full bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
                <div className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full w-[94%] animate-pulse"></div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/30 border border-slate-800/50 rounded-[3rem] p-10 backdrop-blur-md">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-slate-800 rounded-2xl border border-slate-700"><CalendarIcon className="w-5 h-5 text-slate-500" /></div>
              <h3 className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">Event Metadata</h3>
            </div>
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-slate-800/50">
                <span className="text-[11px] text-slate-600 uppercase font-black tracking-widest">Protocol</span>
                <span className="text-[11px] text-white font-black uppercase tracking-widest">{detail?.category}</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-slate-800/50">
                <span className="text-[11px] text-slate-600 uppercase font-black tracking-widest">Sync Time</span>
                <span className="text-[11px] text-white font-black tracking-widest">{new Date(detail?.date || 0).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })} UTC</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[11px] text-slate-600 uppercase font-black tracking-widest">Encryption</span>
                <span className="text-[11px] text-emerald-500 font-black uppercase tracking-widest">AES-GCM</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Player;
