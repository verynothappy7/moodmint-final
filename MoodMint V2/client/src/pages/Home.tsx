import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Youtube, Twitch, ArrowRight, Lock } from 'lucide-react'; // Assuming Twitch icon exists or I'll use generic
// Lucide doesn't have a Twitch icon by default in older versions, I'll check imports or use text/SVG. 
// Actually I'll use a custom SVG for Twitch if needed, but let's try Lucide 'Twitch' first or just text. 
// Wait, I can see 'Youtube' is impoted from lucide-react in Dashboard. 
// Let's use 'MessageSquare' or generic if Twitch is missing, but standard Lucide has Twitch since v0.x? No, typically icons get added.
// I will just use an SVG for Twitch to be safe and "Premium".

import { useSocket } from '../context/SocketContext';

export const Home = () => {
    const { user } = useSocket();
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">

            {/* Ambient Background */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-[600px] h-[400px] bg-mint-500/5 rounded-full blur-[100px] pointer-events-none" />

            {/* Header */}
            <div className="text-center mb-16 relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">
                    Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-mint-400 to-indigo-400">{(user as any)?.name || 'Creator'}</span>
                </h1>
                <p className="text-slate-400 text-lg">Select a data source to begin.</p>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl relative z-10">

                {/* Twitch Card (Active) */}
                <div
                    onClick={() => navigate('/dashboard')}
                    className="group relative bg-slate-900/50 backdrop-blur-xl border border-indigo-500/20 hover:border-indigo-500/50 rounded-3xl p-8 cursor-pointer transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1"
                >
                    <div className="absolute top-4 right-4 flex items-center gap-2">
                        <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">Connected</span>
                    </div>

                    <div className="mb-6 w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20 group-hover:scale-110 transition-transform duration-300">
                        {/* Twitch SVG */}
                        <svg className="w-8 h-8 text-white fill-current" viewBox="0 0 24 24">
                            <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h2.998L22.286 11.143V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
                        </svg>
                    </div>

                    <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors">Twitch Live</h3>
                    <p className="text-slate-400 text-sm leading-relaxed mb-6">
                        Real-time sentiment analysis, hype train prediction, and chat velocity tracking.
                    </p>

                    <div className="flex items-center text-white font-bold text-sm group-hover:gap-2 transition-all">
                        Launch Dashboard <ArrowRight className="w-4 h-4 ml-2" />
                    </div>

                    {/* Active Indicator Ring */}
                    <div className="absolute inset-0 border-2 border-indigo-500/0 rounded-3xl group-hover:border-indigo-500/50 transition-colors duration-300" />
                </div>


                {/* Youtube Card (Coming Soon) */}
                <div className="relative bg-slate-900/30 border border-white/5 rounded-3xl p-8 overflow-hidden grayscale opacity-75 hover:opacity-100 transition-opacity duration-300 group">
                    <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <Lock className="w-8 h-8 text-slate-400 mb-2" />
                        <span className="text-white font-bold tracking-widest text-sm uppercase">Coming Soon</span>
                    </div>

                    <div className="mb-6 w-16 h-16 rounded-2xl bg-red-600 flex items-center justify-center shadow-lg shadow-red-600/20">
                        <Youtube className="w-8 h-8 text-white" />
                    </div>

                    <h3 className="text-2xl font-bold text-slate-300 mb-2">YouTube Live</h3>
                    <p className="text-slate-500 text-sm leading-relaxed mb-6">
                        Stream health, Super Chat analytics, and VOD sentiment tracking.
                    </p>

                    <div className="flex items-center text-slate-500 font-bold text-sm">
                        Integration Pending
                    </div>
                </div>

            </div>

            <div className="mt-12 text-slate-600 text-xs font-mono">
                MoodMint • Connected to Node {Math.floor(Math.random() * 10)}
            </div>
        </div>
    );
};
