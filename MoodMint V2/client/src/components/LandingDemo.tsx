import React, { useState, useEffect, useRef } from 'react';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Activity, LayoutDashboard, BarChart2, TrendingUp, Smile, Zap, ArrowRight, Home, Settings, HelpCircle, AlertCircle, X, Check } from 'lucide-react';

// Simplified types for the simulation
type ViewState = 'DASHBOARD' | 'ANALYTICS';
type DemoPhase = 'DASHBOARD_ACTIVE' | 'CLICKING_ANALYTICS' | 'ANALYTICS_TOP' | 'SCROLLING' | 'ANALYTICS_BOTTOM' | 'RESETTING';

export const LandingDemo = () => {
    // --- Simulation State ---
    const [view, setView] = useState<ViewState>('DASHBOARD');
    const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
    const [scrollOffset, setScrollOffset] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);

    // --- Data State (from previous demo) ---
    const [score, setScore] = useState(50);
    const [history, setHistory] = useState<{ time: string; score: number }[]>([]);
    const [activeAlert, setActiveAlert] = useState<string | null>(null);

    // Prediction Simulation
    const [showPrediction, setShowPrediction] = useState(false);

    // --- Phase Loop ---
    useEffect(() => {
        let phase: DemoPhase = 'DASHBOARD_ACTIVE';
        let timeoutId: ReturnType<typeof setTimeout>;

        const runSequence = () => {
            // 1. Start at Dashboard (0s)
            setView('DASHBOARD');
            setShowPrediction(false);
            setScrollOffset(0);
            if (containerRef.current) containerRef.current.scrollTop = 0;
            phase = 'DASHBOARD_ACTIVE';

            // Show Prediction Toast visually after 2s
            setTimeout(() => {
                if (phase === 'DASHBOARD_ACTIVE') setShowPrediction(true);
            }, 2000);

            // 2. Switch to Analytics (after 6s)
            timeoutId = setTimeout(() => {
                setShowPrediction(false);
                phase = 'CLICKING_ANALYTICS';
                setView('ANALYTICS');

                // 3. Stay at top of Analytics (after +1s)
                timeoutId = setTimeout(() => {
                    phase = 'ANALYTICS_TOP';

                    // 4. Scroll Down (after +2.5s)
                    timeoutId = setTimeout(() => {
                        phase = 'SCROLLING';
                        if (containerRef.current) {
                            containerRef.current.scrollTo({ top: 400, behavior: 'smooth' }); // Scroll deeper
                            setScrollOffset(400);
                        }

                        // 5. Reset Loop (after +5s)
                        timeoutId = setTimeout(() => {
                            phase = 'RESETTING';
                            runSequence();
                        }, 5000);

                    }, 2500); // Wait 2.5s at top of analytics
                }, 500); // Quick transition
            }, 6000); // Stay on Dashboard for 6s
        };

        runSequence();

        return () => clearTimeout(timeoutId);
    }, []);


    // --- Data Loop (Continuous) ---
    useEffect(() => {
        // Init history
        const initialHistory = Array.from({ length: 20 }, (_, i) => ({
            time: `${10 + Math.floor(i / 60)}:${(i % 60).toString().padStart(2, '0')}`,
            score: 50 + Math.sin(i * 0.5) * 20
        }));
        setHistory(initialHistory);

        const interval = setInterval(() => {
            setScore(prev => {
                const change = (Math.random() - 0.5) * 10;
                const newScore = Math.max(0, Math.min(100, prev + change));

                // Trigger Alerts
                if (newScore > 85 && !activeAlert) {
                    setActiveAlert('HYPE TRAIN');
                    setTimeout(() => setActiveAlert(null), 3000);
                }
                return newScore;
            });

            setHistory(prev => {
                const now = new Date();
                const timeStr = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;

                // Robustness: ensure prev exists
                if (prev.length === 0) return [{ time: timeStr, score: 50 }];

                const lastScore = prev[prev.length - 1].score;
                const nextScore = Math.max(0, Math.min(100, lastScore + (Math.random() - 0.5) * 10));

                // Keep history size fixed for demo
                const newHist = [...prev.slice(1), { time: timeStr, score: nextScore }];
                return newHist;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [activeAlert]);


    // --- Helper Colors ---
    const getMoodColor = (s: number) => {
        if (s >= 60) return '#22c55e';
        if (s >= 40) return '#eab308';
        return '#ef4444';
    };
    const moodColor = getMoodColor(score);


    return (
        <div className="w-full h-full bg-slate-900 border border-slate-700 rounded-lg flex overflow-hidden text-slate-200 font-sans text-[10px] sm:text-xs select-none">

            {/* --- MOCK SIDEBAR --- */}
            <div className="w-16 sm:w-48 bg-slate-800 border-r border-slate-700 flex flex-col flex-shrink-0 transition-all duration-300">
                {/* Logo Area */}
                <div className="h-12 flex items-center justify-center sm:justify-start sm:px-4 border-b border-slate-700">
                    <div className="w-6 h-6 bg-mint-500 rounded flex items-center justify-center text-white font-bold mr-0 sm:mr-2">M</div>
                    <span className="hidden sm:inline font-bold text-white">MoodMint</span>
                </div>

                {/* Nav Links */}
                <div className="flex-1 py-4 flex flex-col gap-1 px-2">
                    <div className={`flex items-center gap-2 px-2 py-2 rounded-lg text-slate-400 opacity-50`}>
                        <Home className="w-4 h-4" />
                        <span className="hidden sm:inline">Home</span>
                    </div>

                    <div className={`flex items-center gap-2 px-2 py-2 rounded-lg transition-colors duration-300 ${view === 'DASHBOARD' ? 'bg-mint-500/20 text-mint-400 font-bold' : 'text-slate-400'}`}>
                        <LayoutDashboard className="w-4 h-4" />
                        <span className="hidden sm:inline">Dashboard</span>
                    </div>

                    <div className={`flex items-center gap-2 px-2 py-2 rounded-lg transition-colors duration-300 ${view === 'ANALYTICS' ? 'bg-mint-500/20 text-mint-400 font-bold' : 'text-slate-400'}`}>
                        <BarChart2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Analytics</span>
                    </div>

                    <div className="mt-4 border-t border-slate-700 pt-2 px-2 hidden sm:block">
                        <span className="text-[8px] uppercase text-slate-500 font-bold tracking-wider">Config</span>
                    </div>
                    <div className={`flex items-center gap-2 px-2 py-2 rounded-lg text-slate-400 opacity-50`}>
                        <Settings className="w-4 h-4" />
                        <span className="hidden sm:inline">Settings</span>
                    </div>
                </div>

                {/* Status Footer */}
                <div className="p-2 sm:p-4 border-t border-slate-700 bg-slate-900/50">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-mint-500 animate-pulse"></div>
                        <span className="hidden sm:inline text-[10px] text-slate-400">Live Analysis</span>
                    </div>
                </div>
            </div>

            {/* --- MAIN CONTENT MOCK --- */}
            <div
                ref={containerRef}
                className="flex-1 bg-slate-900 overflow-y-auto relative scroll-smooth no-scrollbar"
                style={{ scrollBehavior: 'smooth' }}
            >
                {/* Header Mock */}
                <div className="sticky top-0 z-10 bg-slate-900/90 backdrop-blur border-b border-slate-700 px-4 h-12 flex items-center justify-between">
                    <h2 className="font-bold text-white text-sm">
                        {view === 'DASHBOARD' ? 'Overview' : 'Post-Stream Analytics'}
                    </h2>
                    <div className="flex items-center gap-3">
                        {/* Toggle Mock */}
                        <div className="w-8 h-4 bg-slate-700 rounded-full flex items-center px-0.5">
                            <div className="w-3 h-3 bg-white rounded-full"></div>
                        </div>
                        {/* Avatar Mock */}
                        <div className="w-6 h-6 bg-purple-500 rounded-full"></div>
                    </div>
                </div>

                {/* --- DASHBOARD VIEW --- */}
                {view === 'DASHBOARD' && (
                    <div className="p-4 grid grid-cols-1 gap-4 animate-in fade-in zoom-in duration-300 relative min-h-[400px]">
                        {/* Mood Score Card */}
                        <div className={`rounded-xl p-4 border border-slate-700 flex items-center justify-between transition-colors duration-500 ${score > 80 ? 'bg-green-900/10' : score < 20 ? 'bg-red-900/10' : 'bg-slate-800'}`}>
                            <div>
                                <h3 className="text-slate-400 uppercase tracking-wider text-[10px]">Current Mood Score</h3>
                                <div className="text-3xl font-bold text-white mt-1 ">{Math.round(score)}</div>
                                <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1">
                                    <TrendingUp className="w-3 h-3" /> Trend: {score > 52 ? 'rising' : 'falling'}
                                </div>
                            </div>
                            {/* Gauge Mini */}
                            <div className="relative w-14 h-14">
                                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                    <circle cx="50" cy="50" r="45" fill="none" stroke="#1e293b" strokeWidth="12" />
                                    <circle cx="50" cy="50" r="45" fill="none" stroke={moodColor} strokeWidth="12" strokeDasharray="283" strokeDashoffset={283 - (283 * score / 100)} strokeLinecap="round" />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-xs font-bold text-white">{score > 50 ? 'POS' : 'NEG'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Chart Card */}
                        <div className="rounded-xl p-4 bg-slate-800 border border-slate-700 h-48 flex flex-col">
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="text-white font-bold text-[10px]">Sensors</h3>
                                <div className="flex gap-1">
                                    <span className="px-1.5 py-0.5 bg-slate-700 rounded text-[8px] text-white">1m</span>
                                    <span className="px-1.5 py-0.5 rounded text-[8px] text-slate-500">5m</span>
                                </div>
                            </div>
                            <div className="flex-1 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={history}>
                                        <defs>
                                            <linearGradient id="colorDash" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                                                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                                        <Area type="monotone" dataKey="score" stroke="#22c55e" strokeWidth={2} fill="url(#colorDash)" isAnimationActive={false} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Recent Events */}
                        <div className="grid grid-cols-2 gap-2">
                            <div className="rounded-xl bg-slate-800 border border-slate-700 p-3">
                                <div className="text-slate-400 text-[10px] mb-1">Chat Velocity</div>
                                <div className="text-lg font-bold text-white flex items-center gap-2">
                                    Normal <Activity className="w-4 h-4 text-green-500" />
                                </div>
                            </div>
                            <div className="rounded-xl bg-slate-800 border border-slate-700 p-3">
                                <div className="text-slate-400 text-[10px] mb-1">Dominant Emote</div>
                                <div className="text-lg font-bold text-white flex items-center gap-2">
                                    POG <Smile className="w-4 h-4 text-yellow-500" />
                                </div>
                            </div>
                        </div>

                        {/* --- PREDICTION TOAST POPUP --- */}
                        {showPrediction && (
                            <div className="absolute bottom-4 right-4 max-w-[200px] bg-slate-800 border border-slate-600 shadow-xl rounded-lg p-3 animate-in slide-in-from-bottom-4 fade-in duration-500 z-50">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-1.5 text-mint-400">
                                        <Zap className="w-3 h-3 fill-mint-400" />
                                        <span className="text-[10px] font-bold uppercase">Prediction Idea</span>
                                    </div>
                                    <X className="w-3 h-3 text-slate-500 cursor-pointer" />
                                </div>
                                <h4 className="text-white font-bold text-xs mb-1">Will Streamer Win?</h4>
                                <p className="text-slate-400 text-[10px] mb-2 leading-tight">Sentiment is rising. Good time to run a prediction!</p>
                                <div className="flex gap-2">
                                    <button className="flex-1 bg-mint-500 hover:bg-mint-600 text-slate-900 text-[10px] font-bold py-1 px-2 rounded flex items-center justify-center gap-1">
                                        <Check className="w-3 h-3" /> Start
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* --- ANALYTICS VIEW --- */}
                {view === 'ANALYTICS' && (
                    <div className="p-4 space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                        {/* Header Removed to match design */}

                        {/* Timeline */}
                        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 h-56">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-white font-bold">Session Mood Timeline</h3>
                                <div className="flex gap-2 text-[8px] text-slate-400">
                                    <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> Chaos</span>
                                    <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Hype</span>
                                </div>
                            </div>
                            <ResponsiveContainer width="100%" height="80%">
                                <AreaChart data={history}>
                                    <defs>
                                        <linearGradient id="colorSession" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.5} />
                                    <XAxis dataKey="time" tick={{ fontSize: 8, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 8, fill: '#94a3b8' }} axisLine={false} tickLine={false} domain={[0, 100]} />

                                    <Area type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={2} fill="url(#colorSession)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>

                        {/* KEY MOMENTS (Scroll Target) */}
                        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700" id="key-moments">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-white font-bold flex items-center gap-2">
                                    Key Moments
                                </h3>
                                <span className="text-xs text-mint-400 cursor-pointer hover:underline flex items-center gap-1">View All <ArrowRight className="w-3 h-3" /></span>
                            </div>

                            <div className="space-y-2">
                                {history.slice(0, 3).map((h, i) => (
                                    <div key={i} className="p-2 bg-slate-700/50 rounded-lg flex items-center gap-3">
                                        <span className="font-mono text-slate-500 text-[10px]">{h.time}</span>
                                        <div className="flex-1">
                                            <div className="text-white font-medium text-xs">{i === 0 ? 'Possible Hype' : i === 1 ? 'Engagement Spike' : 'Chat Lull'}</div>
                                            <div className="text-[10px] text-slate-400">Score: {Math.round(h.score)}</div>
                                        </div>
                                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${h.score > 60 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                            {h.score > 60 ? 'HYPE' : 'NORMAL'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recent Support */}
                        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-white font-bold">Recent Support</h3>
                                <ArrowRight className="w-3 h-3 text-mint-400" />
                            </div>
                            <div className="p-2 bg-slate-700/50 rounded-lg flex items-center gap-3">
                                <div className="flex-1">
                                    <div className="text-white font-medium text-xs">User123</div>
                                    <div className="text-[10px] text-slate-400">Great stream!</div>
                                </div>
                                <span className="text-yellow-400 font-bold text-xs">500 bits</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
