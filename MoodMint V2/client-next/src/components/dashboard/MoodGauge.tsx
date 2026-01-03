"use client";

import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { useMemo, useState, useEffect } from 'react';

interface MoodGaugeProps {
    score: number;
    trend: 'rising' | 'falling' | 'stable';
    chaos: boolean;
    emote?: string;
}

export const MoodGauge = ({ score, trend, chaos, emote }: MoodGaugeProps) => {
    // Rick's Fix: Sanitize input to prevent NaN/Infinity crashes on startup
    const safeScore = (Number.isFinite(score) && score >= 0 && score <= 100) ? score : 50;

    // Use safeScore for everything visual
    const data = [{ name: 'Mood', value: safeScore }];

    // Rick's Fix: "Visual Breathing" - Make it feel alive even when static
    const [jitter, setJitter] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            // Tiny heartbeat noise (-1.5 to 1.5)
            setJitter((Math.random() - 0.5) * 3);
        }, 800);
        return () => clearInterval(interval);
    }, []);

    // Calculate color based on score (Mint to Red)
    const color = useMemo(() => {
        if (safeScore > 60) return '#10b981'; // Emerald 500 (Tailwind Match)
        if (safeScore > 30) return '#facc15'; // Yellow 400
        return '#ef4444'; // Red 500
    }, [safeScore]);

    return (
        <div className="relative w-full h-[300px] lg:h-[400px] flex justify-center items-center">

            <div className="relative z-10 w-full h-full">
                <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart
                        innerRadius="70%"
                        outerRadius="100%"
                        barSize={20}
                        data={data}
                        startAngle={180}
                        endAngle={0}
                    >
                        <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                        <RadialBar
                            background
                            dataKey="value"
                            angleAxisId={0}
                            cornerRadius={10}
                            fill={color}
                        />
                        {/* Main Score - Rendered HTML overlay instead of SVG text for better font control in Next.js */}
                    </RadialBarChart>
                </ResponsiveContainer>
            </div>

            {/* Center Label Overlay */}
            <div className="absolute inset-0 flex flex-col justify-center items-center z-20 mt-8 pointer-events-none">
                <span className="text-6xl font-black tracking-tighter filter drop-shadow-lg transition-colors duration-500" style={{ color }}>
                    {Math.round(safeScore)}
                </span>

                <div className="text-muted-foreground text-xl font-medium uppercase tracking-widest mt-2">{trend}</div>
                {emote && <div className="text-4xl mt-4 animate-bounce">{emote}</div>}
            </div>

            {/* The "Tattoo" Watermark */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-[10px] font-mono uppercase tracking-widest text-emerald-500/30 select-none pointer-events-none">
                Powered by MoodMint
            </div>

            {/* Needle (Simulated with rotation) */}
            <motion.div
                className="absolute bottom-1/2 left-1/2 w-1 h-24 lg:h-32 bg-foreground origin-bottom -translate-x-1/2 rounded-full z-20 shadow-lg shadow-black/50"
                initial={{ rotate: -90 }}
                animate={{
                    // Base Rotation + Breathing Jitter + Chaos Shake
                    rotate: (safeScore / 100) * 180 - 90 + jitter + (chaos ? (Math.random() * 10 - 5) : 0)
                }}
                transition={{ type: "spring", stiffness: 50, damping: 15 }}
            />
        </div>
    );
};
