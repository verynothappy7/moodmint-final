import React, { useEffect, useState, useRef, useMemo, memo } from 'react';
import { useMoodSocket } from '../hooks/useMoodSocket';
import { motion, AnimatePresence } from 'framer-motion';
import { ShatteredGlass } from '../components/ShatteredGlass';



// Overlay Gauge with Visual Breathing
const OverlayGauge = ({ score }: { score: number }) => {
    const [jitter, setJitter] = useState(0);

    useEffect(() => {
        // "Breathing" Loop
        const interval = setInterval(() => {
            // Random noise between -1.5 and 1.5
            const noise = (Math.random() - 0.5) * 3;
            setJitter(noise);
        }, 800); // 120bpm heartbeat
        return () => clearInterval(interval);
    }, []);

    const getColor = (s: number) => {
        if (s >= 60) return '#22c55e'; // Green (Positive)
        if (s <= 40) return '#ef4444'; // Red (Negative)
        return '#8b5cf6'; // Violet (Neutral)
    };

    // Apply jitter to the displayed score for the "bar" length
    // But keep the text stable so it's readable
    const aliveScore = Math.max(0, Math.min(100, score + jitter));

    return (
        <div className="flex flex-col items-center">
            {/* Wrapper for Gauge to maintain size */}
            <div className="relative w-64 h-64 flex items-center justify-center">
                {/* Background Circle */}
                <div className="absolute w-60 h-60 rounded-full border-[20px] border-slate-900/50" />

                {/* Active Circle */}
                <motion.svg
                    viewBox="0 0 100 100"
                    className="w-full h-full drop-shadow-xl"
                    animate={{ rotate: -90 + (jitter * 0.5) }} // Subtle rotation shake
                    transition={{ type: "spring", stiffness: 100 }}
                >
                    <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="rgba(15, 23, 42, 0.8)"
                        strokeWidth="10"
                    />
                    <motion.circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke={getColor(score)}
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray="251.2"
                        animate={{
                            strokeDashoffset: 251.2 - (251.2 * (aliveScore / 100))
                        }}
                        transition={{
                            type: "spring",
                            stiffness: Math.abs(score - 50) > 20 ? 300 : 100, // Stiff if Hype/Chaos, Soft if Neutral
                            damping: 20
                        }}
                    />
                </motion.svg>

                {/* Score Text - INSIDE Circle */}
                <div className="absolute inset-0 flex items-center justify-center z-10">
                    <span className="text-6xl font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                        {Math.round(score)}
                    </span>
                </div>
            </div>

            {/* Label - BELOW Circle */}
            <div className="mt-2 flex flex-col items-center justify-center z-10">
                <span className="text-sm font-bold text-white uppercase tracking-widest drop-shadow-md bg-slate-900/80 px-2 py-0.5 rounded">
                    {score >= 60 ? 'POSITIVE' : score <= 40 ? 'NEGATIVE' : 'NEUTRAL'}
                </span>
            </div>
        </div>
    );
};


// Watermark Component
const Watermark = ({ visible }: { visible: boolean }) => (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.2 }} // Fast fade out for shatter
        className="fixed bottom-6 right-6 flex flex-col items-center z-40"
    >
        {/* Mock QR Code (CSS only for now) */}
        <div className="bg-white p-1 rounded mb-2 shadow-[0_0_15px_rgba(16,185,129,0.4)]">
            <div className="w-16 h-16 bg-slate-900 flex items-center justify-center">
                <span className="text-xs text-emerald-500 font-bold">GET APP</span>
            </div>
        </div>

        <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/60 font-bold">Powered By</span>
            <span className="text-lg font-black tracking-tighter text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.8)]">
                mood.mint
            </span>
        </div>
    </motion.div>
);

import { Area, AreaChart, ResponsiveContainer, YAxis } from 'recharts';

// Chat Log Component
const ChatLog = ({ messages }: { messages: { user: string, message: string, impact?: number | null }[] }) => (
    <div className="fixed right-0 top-0 bottom-0 w-80 bg-slate-950/90 border-l border-white/10 p-4 overflow-y-auto font-mono text-xs z-30 backdrop-blur-md shadow-2xl">
        <h3 className="text-emerald-500 font-bold mb-4 uppercase tracking-wider flex items-center justify-between">
            <span>Live Chat</span>
            <span className="text-[10px] opacity-50">REAL-TIME SENTIMENT</span>
        </h3>
        <div className="flex flex-col gap-2">
            {[...messages].reverse().map((msg, i) => {
                let impactColor = "text-slate-500";
                let impactEmoji = "•";
                if (msg.impact !== undefined && msg.impact !== null) {
                    if (msg.impact > 60) { impactColor = "text-green-400"; impactEmoji = "▲"; }
                    else if (msg.impact < 40) { impactColor = "text-red-400"; impactEmoji = "▼"; }
                }

                return (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-3 rounded bg-white/5 border border-white/5 flex items-start gap-2 group hover:bg-white/10 transition-colors"
                    >
                        <div className={`mt-0.5 w-6 text-center font-bold ${impactColor}`} title={`Sentiment Score: ${msg.impact ?? 'Neutral'}`}>
                            {impactEmoji}
                        </div>
                        <div className="flex-1">
                            <span className="font-bold text-slate-300 mr-2 opacity-75">{msg.user}:</span>
                            <span className="text-slate-100 break-words leading-relaxed">{msg.message}</span>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    </div>
);

// Graph Component
const MoodGraph = ({ data }: { data: { value: number }[] }) => (
    <div className="fixed left-0 bottom-0 top-0 w-64 bg-slate-950/80 border-r border-white/10 p-4 z-30 backdrop-blur-sm flex flex-col justify-end">
        <h3 className="text-emerald-500 font-bold mb-4 uppercase tracking-wider absolute top-4 left-4">Sentiment History</h3>
        <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="value" stroke="#10B981" fillOpacity={1} fill="url(#colorValue)" isAnimationActive={false} />
                    <YAxis domain={[0, 100]} hide />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    </div>
);


export const Overlay = () => {
    const { moodData, chatMessages } = useMoodSocket();
    const [isShattered, setIsShattered] = useState(false);
    const [prevScore, setPrevScore] = useState(moodData?.score || 50);
    const [cooldown, setCooldown] = useState(false);

    // Graph Data State
    const [graphData, setGraphData] = useState<{ value: number }[]>([]);

    useEffect(() => {
        // Enforce Transparency
        document.body.style.backgroundColor = 'transparent';
        document.documentElement.style.backgroundColor = 'transparent';
        return () => {
            document.body.style.backgroundColor = '';
            document.documentElement.style.backgroundColor = '';
        };
    }, []);

    useEffect(() => {
        if (!moodData) return;

        // Update Graph
        setGraphData(prev => [...prev.slice(-50), { value: moodData.score }]);

        const velocity = Math.abs(moodData.score - prevScore);
        // Updated Trigger: Score < 20 (Chaos) OR Score > 90 (Hype)
        const isCritical = moodData.score < 20 || moodData.score > 90;

        // SHATTER TRIGGER
        if (isCritical && velocity > 10 && !cooldown && !isShattered) {
            console.log("SHATTER TRIGGERED! V:", velocity, "S:", moodData.score);
            setIsShattered(true);
            setCooldown(true);

            // Play Sound
            const audio = new Audio('/sounds/shatter_glitch.mp3');
            audio.volume = 0.5; // Don't blow out their eardrums, let them mix it in OBS
            audio.play().catch(e => console.log("Audio autoplay blocked? Check OBS browser source settings: 'Control Audio via OBS' must be enabled.", e));

            // Restoration Timer
            setTimeout(() => {
                setIsShattered(false);
            }, 4000);

            // Cooldown Reset
            setTimeout(() => {
                setCooldown(false);
            }, 30000);
        }

        setPrevScore(moodData.score);
    }, [moodData?.score, cooldown, isShattered]); // Optional chaining in deps might be tricky, but moodData changes ref usually

    if (!moodData) return <div className="text-white">Connecting...</div>;

    return (
        <div className="min-h-screen flex items-center justify-center bg-transparent overflow-hidden font-sans relative">
            {/* Test Bench Panels */}
            <MoodGraph data={graphData} />
            <ChatLog messages={chatMessages || []} />

            {/* Dynamic Watermark - Hides when shattered */}
            <Watermark visible={!isShattered} />

            <AnimatePresence mode='wait'>
                {!isShattered ? (
                    <motion.div
                        key="gauge"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1, transition: { duration: 2, ease: "easeOut" } }}
                        exit={{ opacity: 0, transition: { duration: 0 } }}
                        className="relative"
                    >
                        <OverlayGauge score={moodData.score} />
                    </motion.div>
                ) : (
                    <motion.div key="shards" className="relative w-64 h-64">
                        <ShatteredGlass />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Test Trigger (Dev Only - ALWAYS VISIBLE FOR VERIFICATION) */}
            <div className="fixed bottom-4 left-4 z-[9999] opacity-0 hover:opacity-50 transition-opacity">
                <button
                    onClick={() => {
                        console.log("Manual Shatter Triggered");
                        setIsShattered(true);
                        setTimeout(() => setIsShattered(false), 4000);
                    }}
                    className="bg-red-600 text-white font-bold text-xs px-2 py-1 rounded"
                >
                    TEST
                </button>
            </div>
        </div>
    );
};
