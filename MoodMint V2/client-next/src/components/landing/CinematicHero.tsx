"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Zap, Radio } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Area, AreaChart, ResponsiveContainer, YAxis } from 'recharts';

// --- MOCK DATA & CONSTANTS ---

const CHAT_MESSAGES = [
    // Good Vibes
    { user: "FanBoy99", text: "This stream is fiireee! 🔥", type: "good" },
    { user: "StreamLover", text: "Insane gameplay", type: "good" },
    { user: "Mod_Dave", text: "Lets gooo team!", type: "good" },
    { user: "PogChamp2", text: "PogPogPog", type: "good" },

    // Mid/Transition
    { user: "Hater1", text: "mid", type: "bad" },
    { user: "Critic_X", text: "kinda boring tbh", type: "bad" },
    { user: "TrollFace", text: "L stream", type: "bad" },
    { user: "Viewer00", text: "????", type: "bad" },

    // Chaos
    { user: "Toxic_Guy", text: "TRASH", type: "bad" },
    { user: "HateTrain", text: "UNSUBBED", type: "bad" },
    { user: "ChaosLord", text: "BOOOOOOO", type: "bad" },

    // Gold/Resolution
    { user: "HypeMan", text: "OMG WHAT A PREDICTION", type: "gold" },
    { user: "Winner_POV", text: "EZ POINTS +500", type: "gold" },
    { user: "RichKid", text: "Take my prime sub!", type: "gold" },
];

type Phase = 'good' | 'decay' | 'chaos' | 'shatter' | 'predicting' | 'gold';

export default function CinematicHero() {
    const [phase, setPhase] = useState<Phase>('good');
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [moodValue, setMoodValue] = useState(90);
    const [glitch, setGlitch] = useState(false);
    const [showButton, setShowButton] = useState(false);

    // For Graph Data
    const [dataPoints, setDataPoints] = useState<{ value: number }[]>([]);

    // Sequence Controller
    useEffect(() => {
        let timeout: NodeJS.Timeout;

        const runSequence = () => {
            // 1. Good Start - Random noise between 85-95
            setPhase('good');
            setMoodValue(90);
            setDataPoints(Array.from({ length: 40 }, () => ({
                value: 85 + Math.random() * 10
            })));

            // 2. Start Decay after 3s
            timeout = setTimeout(() => {
                setPhase('decay');
            }, 3000);

            // 3. Chaos ensues
            setTimeout(() => {
                setPhase('chaos');
                setGlitch(true);
            }, 6000);

            // 4. Shatter point
            setTimeout(() => {
                setPhase('shatter');
                setMoodValue(0);
                setGlitch(false);
                setShowButton(true);
            }, 9000);
        };

        runSequence();

        return () => clearTimeout(timeout);
    }, []);

    // Mood Value Animation Logic based on Phase
    useEffect(() => {
        const interval = setInterval(() => {
            setDataPoints(prev => {
                const last = prev[prev.length - 1]?.value || 50;
                let next = last;

                // Aggressive Changes
                switch (phase) {
                    case 'good':
                        // Rally: mostly up, small drops
                        next = Math.min(98, last + (Math.random() * 4 - 1));
                        break;
                    case 'decay':
                        // Fast drop with volatility
                        next = Math.max(40, last - (Math.random() * 8 + 2));
                        break;
                    case 'chaos':
                        // Violent swings, trending down
                        const shake = Math.random() * 20 - 10;
                        next = Math.max(10, last - 5 + shake);
                        break;
                    case 'shatter':
                        // Flatline at 0 with tiny noise
                        next = Math.random() * 2;
                        break;
                    case 'predicting':
                        // Sharp recovery spike
                        next = Math.min(60, last + 5);
                        break;
                    case 'gold':
                        // To the moon
                        next = Math.min(100, last + (Math.random() * 10 + 5));
                        break;
                }

                const newData = [...prev, { value: next }];
                if (newData.length > 50) newData.shift();
                return newData;
            });
        }, 100);
        return () => clearInterval(interval);
    }, [phase]);

    // Derived mood value for the gauge (smoothed)
    const currentMood = dataPoints[dataPoints.length - 1]?.value || 0;

    const getMoodColor = (value: number) => {
        if (value >= 60) return '#10B981'; // Emerald 500
        if (value >= 30) return '#F59E0B'; // Amber 500
        return '#EF4444'; // Red 500
    };

    const currentColor = getMoodColor(currentMood);


    const handlePredict = () => {
        setShowButton(false);
        setPhase('predicting');

        // Simulate Prediction "Working"
        setTimeout(() => {
            setPhase('gold');
        }, 2000);
    };

    return (
        <div className="relative w-full max-w-6xl mx-auto h-auto md:h-[600px] bg-slate-950 text-slate-200 rounded-xl overflow-hidden border border-white/10 shadow-2xl backdrop-blur-sm">

            {/* --- BACKGROUND FLUID MESH --- */}
            <div className={cn("absolute inset-0 transition-opacity duration-1000", phase === 'gold' ? 'opacity-100' : 'opacity-0')}>
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/10 to-transparent" />
            </div>

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 h-full p-6 gap-6">

                {/* --- LEFT: DASHBOARD MAIN --- */}
                <div className="col-span-1 md:col-span-9 flex flex-col relative h-full">

                    {/* Header / Status */}
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                <Radio className="w-6 h-6 text-emerald-500" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white tracking-tight">Stream Overview</h3>
                                <p className="text-sm text-slate-400">Real-time Sentiment Analysis</p>
                            </div>
                        </div>

                        <div className="bg-slate-900/50 border border-white/10 px-4 py-2 rounded-full flex items-center gap-3">
                            <div className={cn("w-2 h-2 rounded-full animate-pulse", phase === 'shatter' ? "bg-red-500" : "bg-emerald-500")} />
                            <span className="text-sm font-mono font-bold text-slate-400 hidden sm:inline">
                                {phase === 'good' && "SYSTEM OPTIMAL"}
                                {phase === 'decay' && "TREND: DOWN"}
                                {phase === 'chaos' && "WARNING: HIGH VELOCITY"}
                                {phase === 'shatter' && "SYSTEM CRITICAL"}
                                {phase === 'predicting' && "ANALYZING..."}
                                {phase === 'gold' && "SYSTEM OPTIMAL"}
                            </span>
                            {/* Mobile Short Text */}
                            <span className="text-sm font-mono font-bold text-slate-400 sm:hidden">
                                {phase === 'good' && "OPTIMAL"}
                                {phase === 'decay' && "DOWN"}
                                {phase === 'chaos' && "CHAOS"}
                                {phase === 'shatter' && "CRIT."}
                                {phase === 'predicting' && "ANA."}
                                {phase === 'gold' && "GOOD"}
                            </span>
                        </div>
                    </div>

                    {/* Main Content Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 flex-1">

                        {/* Mood Gauge Card */}
                        <div className="bg-slate-900/50 border border-white/5 rounded-xl p-8 flex flex-col items-center justify-center relative overflow-hidden backdrop-blur-sm min-h-[300px]">
                            <div className="absolute top-4 left-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Current Mood</div>

                            <div className="relative w-56 h-56 flex items-center justify-center scale-110">
                                <AnimatePresence mode="wait">
                                    {phase === 'shatter' ? (
                                        <motion.div
                                            key="shatter"
                                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                            className="w-full h-full flex items-center justify-center"
                                        >
                                            <ShatteredMeter />
                                        </motion.div>
                                    ) : (
                                        <MoodMeter value={currentMood} phase={phase} />
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* Main Status Text (Below Gauge) */}
                            <motion.div className="mt-6 text-center h-8">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={phase}
                                        initial={{ y: 10, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        exit={{ y: -10, opacity: 0 }}
                                        className={cn(
                                            "text-lg font-black uppercase tracking-widest",
                                            phase === 'good' && "text-emerald-500",
                                            (phase === 'decay' || phase === 'chaos') && "text-red-500",
                                            phase === 'shatter' && "text-red-600 animate-pulse",
                                            phase === 'gold' && "text-yellow-400"
                                        )}
                                    >
                                        {phase === 'good' && "VIBES: IMMACULATE"}
                                        {phase === 'decay' && "VIBES: SLIPPING..."}
                                        {phase === 'chaos' && "TOXICITY SPIKE"}
                                        {phase === 'shatter' && "STREAM CRITICAL"}
                                        {phase === 'predicting' && "FIXING VIBES..."}
                                        {phase === 'gold' && "HYPE RESTORED"}
                                    </motion.div>
                                </AnimatePresence>
                            </motion.div>
                        </div>

                        {/* Graph & Stats Card */}
                        <div className="flex flex-col gap-6">
                            {/* Graph Card */}
                            <div className="flex-1 bg-slate-900/50 border border-white/5 rounded-xl p-6 flex flex-col relative overflow-hidden min-h-[200px]">
                                <div className="flex justify-between items-center mb-4">
                                    <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Sentiment History</div>
                                    <div className="flex gap-2">
                                        <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded border border-emerald-500/20">1M</span>
                                        <span className="text-[10px] text-slate-500 px-2 py-1">5M</span>
                                    </div>
                                </div>
                                <div className="absolute inset-x-0 bottom-0 h-32 opacity-80">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={dataPoints}>
                                            <defs>
                                                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor={currentColor} stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor={currentColor} stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <Area
                                                type="monotone"
                                                dataKey="value"
                                                stroke={currentColor}
                                                strokeWidth={3}
                                                fillOpacity={1}
                                                fill="url(#colorValue)"
                                                isAnimationActive={false}
                                            />
                                            <YAxis domain={[0, 100]} hide />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Prediction / Action Card */}
                            <div className="h-32 bg-slate-900/50 border border-white/5 rounded-xl p-6 flex items-center justify-center relative overflow-hidden">
                                <AnimatePresence mode="wait">
                                    {showButton ? (
                                        <motion.button
                                            initial={{ scale: 0.9, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            exit={{ scale: 0.9, opacity: 0 }}
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={handlePredict}
                                            className="w-full h-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xl rounded-lg flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(16,185,129,0.3)] z-20"
                                        >
                                            <Zap className="w-6 h-6 fill-current" />
                                            <span>FIX THE VIBE</span>
                                        </motion.button>
                                    ) : phase === 'gold' ? (
                                        <motion.div
                                            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                            className="flex items-center gap-4"
                                        >
                                            <div className="p-3 bg-yellow-500/10 rounded-full border border-yellow-500/20">
                                                <TrendingUp className="w-6 h-6 text-yellow-500" />
                                            </div>
                                            <div>
                                                <div className="text-sm text-yellow-500 font-bold">PREDICTION SUCCESS</div>
                                                <div className="text-xs text-slate-400">+500 Engagement Points</div>
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <div className="text-center opacity-50">
                                            <div className="text-sm font-bold text-slate-400">AI AGENT ACTIVE</div>
                                            <div className="text-xs text-slate-500 mt-1">Monitoring chat Velocity...</div>
                                        </div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- RIGHT: CHAT STREAM (Hidden on Mobile) --- */}
                <div className="hidden md:flex col-span-3 border-l border-white/10 pl-6 flex-col relative overflow-hidden h-full">
                    <div className="flex items-center justify-between mb-4 flex-shrink-0">
                        <div className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> Live Chat
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">12.4k VIEWERS</div>
                    </div>

                    <div className="flex-1 relative overflow-hidden">
                        <ChatStream phase={phase} />

                        {/* Chaos Overlay */}
                        <AnimatePresence>
                            {(phase === 'chaos' || phase === 'shatter') && (
                                <motion.div
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="absolute inset-0 bg-gradient-to-t from-red-900/20 via-transparent to-transparent z-20 pointer-events-none mix-blend-overlay"
                                />
                            )}
                        </AnimatePresence>
                    </div>
                </div>

            </div>

            {/* Screen Glitch Overlay */}
            <AnimatePresence>
                {glitch && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 0.5, 0, 0.3, 0] }}
                        transition={{ repeat: Infinity, duration: 0.2 }}
                        className="absolute inset-0 bg-red-500/5 z-[60] pointer-events-none mix-blend-color-dodge"
                        style={{ background: 'url("data:image/svg+xml;base64,...")' }} // optional noise texture
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

// --- SUB COMPONENTS ---

function ChatStream({ phase }: { phase: Phase }) {
    // Generate chat messages based on phase
    const [messages, setMessages] = useState<typeof CHAT_MESSAGES>([]);

    useEffect(() => {
        const interval = setInterval(() => {
            let pool = CHAT_MESSAGES.filter(m => m.type === 'good');
            if (phase === 'decay') pool = [...CHAT_MESSAGES.filter(m => m.type === 'good'), ...CHAT_MESSAGES.filter(m => m.type === 'bad')];
            if (phase === 'chaos' || phase === 'shatter') pool = CHAT_MESSAGES.filter(m => m.type === 'bad');
            if (phase === 'gold') pool = CHAT_MESSAGES.filter(m => m.type === 'gold');

            const randomMsg = pool[Math.floor(Math.random() * pool.length)];
            setMessages(prev => [...prev.slice(-12), { ...randomMsg, id: Date.now() + Math.random() }]);
        }, phase === 'chaos' ? 150 : 800);

        return () => clearInterval(interval);
    }, [phase]);

    return (
        <div className="flex flex-col h-full overflow-hidden gap-3 mask-image-gradient py-4">
            <AnimatePresence initial={false}>
                {messages.map((msg: any) => (
                    <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        className={cn(
                            "text-xs p-3 rounded-lg bg-white/5 backdrop-blur-sm border border-white/5",
                            msg.type === 'bad' && "border-red-500/30 bg-red-900/10 text-red-200",
                            msg.type === 'gold' && "border-yellow-500/30 bg-yellow-900/10 text-yellow-200",
                        )}
                    >
                        <span className="font-bold opacity-75 mr-2 text-[10px] uppercase text-slate-400">{msg.user}</span>
                        <div className="leading-tight text-slate-200">{msg.text}</div>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    )
}

function MoodMeter({ value, phase }: { value: number, phase: Phase }) {
    const getMoodColor = (value: number) => {
        if (value >= 60) return '#10B981';
        if (value >= 30) return '#F59E0B';
        return '#EF4444';
    };
    const color = getMoodColor(value);

    return (
        <div className="relative w-full h-full flex items-center justify-center">
            {/* Background Circle */}
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" className="text-white/5" />
                <motion.circle
                    cx="50" cy="50" r="45" fill="none" stroke={color} strokeWidth="8"
                    strokeDasharray="283"
                    animate={{ strokeDashoffset: 283 - (283 * value) / 100 }}
                    transition={{ type: "spring", stiffness: 50 }}
                    className=""
                />
            </svg>
            <div className="absolute flex flex-col items-center">
                <span className={cn("text-5xl font-black", `text-[${color}]`)} style={{ color }}>{Math.round(value)}</span>
            </div>
        </div>
    )
}

function ShatteredMeter() {
    return (
        <div className="relative w-full h-full flex items-center justify-center">
            {/* Broken Pieces */}
            <motion.div
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.1, 0.9, 1] }}
                className="relative"
            >
                <div className="text-6xl font-black text-red-600 tracking-tighter">ERR</div>
            </motion.div>

            {/* Debris Particles */}
            {[...Array(6)].map((_, i) => (
                <motion.div
                    key={i}
                    initial={{ x: 0, y: 0, opacity: 1 }}
                    animate={{
                        x: (Math.random() - 0.5) * 200,
                        y: (Math.random() - 0.5) * 200,
                        opacity: 0,
                        rotate: Math.random() * 360
                    }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="absolute w-4 h-8 bg-red-500/50 rounded-sm"
                />
            ))}
        </div>
    )
}
