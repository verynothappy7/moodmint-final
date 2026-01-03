"use client";

import React, { useState } from 'react';
import {
    Bell,
    Smile,
    ShieldCheck,
    TrendingUp,
    Activity,
    Youtube,
    FileText
} from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';
import { useSocket } from '@/context/socket-provider';
import Link from 'next/link';
import { MoodGauge } from '@/components/dashboard/MoodGauge';
import { generatePostStreamReport } from '@/lib/pdfGenerator';

export default function DashboardPage() {
    const { moodData, moodHistory, user } = useSocket();
    const [upgradeFeature, setUpgradeFeature] = useState('');

    const handleTimeframeClick = (label: string, value: string) => {
        console.log("Timeframe:", label);
    };

    const handlePdfExport = () => {
        // [MOCK] Data we don't track yet (Followers, Rating, Ads)
        const mockMetrics = {
            uniqueViewers: 87, // Hardcoded for demo
            peakViewers: 42,
            avgViewers: 31,
            followers: 12,
            subs: 3,
            rating: 8.2,
            engagementBoost: 34
        };

        const reportData = {
            streamTitle: "Ranked Climb & Just Chatting",
            date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
            duration: "3h 30m",
            metrics: mockMetrics,
            moods: [
                { type: "Hype", peak: 10, timesFilled: 4, contribution: 68, color: "green" },
                { type: "Rage", peak: 8, timesFilled: 0, contribution: 22, color: "red" },
                { type: "Chill", peak: 6, timesFilled: 0, contribution: 10, color: "blue" }
            ],
            topEmotes: [
                { name: "POGGERS", count: 142 },
                { name: "KEKW", count: 89 }
            ],
            predictions: [
                { type: "Hype", question: "Will Hype hit 10?", participation: "68%", winner: "YES", payout: "5 pts" },
                { type: "Rage", question: "Will we tilt?", participation: "59%", winner: "NO", payout: "5 pts" },
                { type: "Clutch", question: "Final Circle Win?", participation: "74%", winner: "YES", payout: "5 pts" }
            ],
            chartElementId: "mood-chart-container"
        };

        generatePostStreamReport(reportData);
    };

    return (
        <>
            {/* Header */}
            <header className="h-20 bg-card border-b border-border flex items-center justify-between px-8">
                <div className="flex items-center gap-4">
                    <Link href="/" className="flex items-center gap-2 group mr-8">
                        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-bold transition-transform group-hover:scale-105">M</div>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">Overview</h1>
                        <p className="text-sm text-muted-foreground">Real-time chat sentiment analysis</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">

                    {/* Mobile: Icon Only */}
                    <button
                        onClick={handlePdfExport}
                        className="flex md:hidden items-center justify-center w-10 h-10 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
                        aria-label="Download PDF Report"
                    >
                        <FileText className="w-5 h-5" />
                    </button>

                    {/* Desktop: Full Button */}
                    <button
                        onClick={handlePdfExport}
                        className="hidden md:flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-emerald-500/20 transition-all hover:scale-105"
                    >
                        <FileText className="w-4 h-4" />
                        Download PDF Report
                    </button>
                    <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-secondary rounded-full border border-border opacity-50 cursor-not-allowed group relative">
                        <Youtube className="w-4 h-4 text-red-600" />
                        <span className="text-xs font-medium text-muted-foreground">YouTube Integration</span>
                    </div>
                    <button className="p-2 text-muted-foreground hover:text-foreground">
                        <Bell className="w-6 h-6" />
                    </button>
                    <div className="h-10 w-10 bg-secondary rounded-full border border-border"></div>
                </div>
            </header>

            {/* Dashboard Grid */}
            <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Mood Score Card */}
                <div className="bg-card rounded-2xl shadow-sm border border-border p-8 flex flex-col items-center justify-center text-center">
                    <h3 className="text-muted-foreground font-medium mb-4">Current Mood Score</h3>

                    {/* Replaced proprietary SVG with shared MoodGauge Component */}
                    <MoodGauge
                        score={moodData.score}
                        trend={moodData.trend}
                        chaos={moodData.chaos_trigger}
                        emote={moodData.dominant_emote}
                    />
                </div>

                {/* Main Chart Card */}
                <div className="lg:col-span-2 bg-card rounded-2xl shadow-sm border border-border p-8">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="font-bold text-lg text-foreground">Mood History</h3>
                            <p className="text-muted-foreground text-sm">Real-time session</p>
                        </div>
                        <div className="flex items-center gap-2 bg-secondary p-1 rounded-lg border border-border">
                            {[
                                { label: '1m', value: '1m' },
                                { label: '5m', value: '5m' },
                                { label: '15m', value: '15m' },
                                { label: '1H', value: '1h' },
                            ].map((opt) => (
                                <button
                                    key={opt.label}
                                    onClick={() => handleTimeframeClick(opt.label, opt.value)}
                                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${opt.label === '1H' && !user?.is_premium ? 'text-amber-500 bg-amber-500/10' : 'text-muted-foreground hover:text-foreground hover:bg-card hover:shadow-sm'}`}
                                >
                                    {opt.label} {opt.label === '1H' && !user?.is_premium && <span>🔒</span>}
                                </button>
                            ))}
                        </div>
                    </div>
                    {/* Added ID for PDF Capture */}
                    <div className="h-64 w-full" id="mood-chart-container">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={moodHistory}>
                                <defs>
                                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="5 5" vertical={false} stroke="var(--border)" strokeOpacity={0.1} />
                                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                                <YAxis hide domain={[0, 100]} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1E1E1E', borderColor: '#333333', color: '#fff' }}
                                    itemStyle={{ color: '#22c55e' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="score"
                                    stroke="#22c55e"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorScore)"
                                    isAnimationActive={true}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Stat Cards */}
                <div className="bg-card rounded-2xl shadow-sm border border-border p-6">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-muted-foreground text-sm font-medium">Chat Status</p>
                            <p className="text-3xl font-extrabold text-foreground mt-2">
                                {moodData.chaos_trigger ? 'CHAOS' : 'Normal'}
                            </p>
                            <p className={`${moodData.chaos_trigger ? 'text-red-500' : 'text-emerald-500'} text-sm font-medium mt-1`}>
                                {moodData.chaos_trigger ? 'High velocity detected' : 'Steady flow'}
                            </p>
                        </div>
                        <div className="p-3 bg-secondary rounded-xl text-muted-foreground">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                    </div>
                </div>

                <div className="bg-card rounded-2xl shadow-sm border border-border p-6">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-muted-foreground text-sm font-medium">Dominant Emote</p>
                            <p className="text-3xl font-extrabold text-foreground mt-2 truncate max-w-[140px]">
                                {moodData.dominant_emote || '-'}
                            </p>
                            <p className="text-muted-foreground text-sm font-medium mt-1">Most frequent</p>
                        </div>
                        <div className="p-3 bg-secondary rounded-xl text-muted-foreground">
                            <Smile className="w-6 h-6" />
                        </div>
                    </div>
                </div>

                <div className="bg-card rounded-2xl shadow-sm border border-border p-6">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-muted-foreground text-sm font-medium">Interventions</p>
                            <p className="text-3xl font-extrabold text-foreground mt-2">0</p>
                            <p className="text-emerald-500 text-sm font-medium mt-1">All systems normal</p>
                        </div>
                        <div className="p-3 bg-secondary rounded-xl text-muted-foreground">
                            <ShieldCheck className="w-6 h-6" />
                        </div>
                    </div>
                </div>

            </div>
        </>
    );
}
