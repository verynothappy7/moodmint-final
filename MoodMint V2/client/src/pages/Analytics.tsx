import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine,
    ReferenceDot
} from 'recharts';
import { sessionData as fallbackSessionData, keyMoments, topChatters, donations, SessionPoint, Donation } from '../data/fallbackData';
import { ChevronRight, ArrowRight, AlertCircle, X } from 'lucide-react';

import { generatePostStreamReport } from '../utils/pdfGenerator';

export const Analytics = () => {
    const [showWarning, setShowWarning] = useState(true);
    const [chartData, setChartData] = useState<SessionPoint[]>(fallbackSessionData);
    const [isLoading, setIsLoading] = useState(true);

    const [donationsList, setDonationsList] = useState<Donation[]>(donations); // Default fallback

    useEffect(() => {
        const fetchData = async () => {
            // If using MOCK env, skip fetch
            if (import.meta.env.VITE_USE_MOCK === 'true') {
                setChartData(fallbackSessionData);
                setIsLoading(false);
                return;
            }

            try {
                // Fetch Mood History
                const res = await fetch(`${import.meta.env.VITE_SERVER_URL || 'http://localhost:3002'}/api/moods/history?resolution=1h`);
                if (res.ok) {
                    const data = await res.json();
                    const formatted = data.map((d: any) => {
                        const date = new Date(d.timestamp);
                        return {
                            time: `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`,
                            score: d.score,
                            ...d
                        };
                    });
                    if (formatted.length > 0) setChartData(formatted);
                }

                // Fetch Real Donations
                const donRes = await fetch(`${import.meta.env.VITE_SERVER_URL || 'http://localhost:3002'}/api/donations`);
                if (donRes.ok) {
                    const donData = await donRes.json();
                    if (donData.length > 0) setDonationsList(donData);
                }

            } catch (err) {
                console.warn("[Analytics] Fetch failed, using fallback:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    const handlePdfExport = () => {
        // [MOCK] Data we don't track yet (Followers, Rating, Ads)
        // In real app, we'd fetch this from Twitch API / Ads Manager
        const mockMetrics = {
            uniqueViewers: 87, // Hardcoded from user request for demo
            peakViewers: 42,
            avgViewers: 31,
            followers: 12,
            subs: 3,
            rating: 8.2,
            engagementBoost: 34
        };

        // Calculate actual mood peaks from session data
        const peaks = {
            hype: Math.max(...chartData.map(d => d.score), 0),
            chaos: Math.min(...chartData.map(d => d.score), 100),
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
            <header className="h-20 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-8 transition-colors duration-300">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Post-Stream Analytics</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Review your last session's performance</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={handlePdfExport}
                        className="flex items-center gap-2 px-4 py-2 bg-mint-500 hover:bg-mint-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-mint-500/20 transition-all hover:scale-105"
                    >
                        Download PDF Report
                    </button>
                    <button
                        onClick={() => {
                            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(chartData, null, 2));
                            const downloadAnchorNode = document.createElement('a');
                            downloadAnchorNode.setAttribute("href", dataStr);
                            downloadAnchorNode.setAttribute("download", `moodmint_session_${new Date().toISOString()}.json`);
                            document.body.appendChild(downloadAnchorNode);
                            downloadAnchorNode.click();
                            downloadAnchorNode.remove();
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
                    >
                        Export JSON
                    </button>
                </div>
            </header>



            <div className={`p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 ${showWarning ? 'pt-4' : 'pt-8'}`}>
                {/* Session Overview */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-8 transition-colors duration-300">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white">Session Mood Timeline</h3>
                        <div className="flex gap-4 text-xs font-medium dark:text-slate-300">
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> Chaos</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span> Hype</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500"></span> Donation</span>
                        </div>
                    </div>
                    {/* ID Added for Capture */}
                    <div className="h-80 w-full" id="mood-chart-container">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorSession" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.2} />
                                <XAxis dataKey="time" tick={{ fill: '#94a3b8' }} axisLine={{ stroke: '#e2e8f0', opacity: 0.2 }} />
                                <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8' }} axisLine={{ stroke: '#e2e8f0', opacity: 0.2 }} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1e293b',
                                        borderColor: '#334155',
                                        color: '#f8fafc',
                                        borderRadius: '0.5rem'
                                    }}
                                    itemStyle={{ color: '#f8fafc' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="score"
                                    stroke="#8b5cf6"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorSession)"
                                />
                                {/* Annotations / Bookmarks */}
                                {keyMoments.map((moment, i) => (
                                    <ReferenceLine
                                        key={i}
                                        x={moment.time}
                                        stroke={
                                            moment.type === 'CHAOS' ? '#ef4444' :
                                                moment.type === 'HYPE' ? '#22c55e' : '#eab308'
                                        }
                                        strokeDasharray="3 3"
                                        label={{
                                            position: 'top',
                                            value: moment.type === 'DONATION' ? '$' : moment.type,
                                            fill: moment.type === 'CHAOS' ? '#ef4444' : moment.type === 'HYPE' ? '#22c55e' : '#eab308',
                                            fontSize: 10
                                        }}
                                    />
                                ))}
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Key Moments */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-8 flex flex-col transition-colors duration-300">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white">Key Moments</h3>
                        <Link to="/analytics/moments" className="text-sm text-mint-600 dark:text-mint-400 font-semibold flex items-center gap-1 hover:underline">
                            View All <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>

                    <div className="space-y-4 flex-1">
                        {keyMoments.slice(0, 5).map((moment, i) => (
                            <div key={i} className="flex items-center gap-4 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl transition-colors">
                                <span className="text-sm font-mono text-slate-500 dark:text-slate-400">{moment.time}</span>
                                <div className="flex-1">
                                    <p className="font-semibold text-slate-900 dark:text-white">{moment.description}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">Score: {Math.round(moment.score)}</p>
                                </div>
                                <span className={`px-2 py-1 rounded text-xs font-bold 
                                    ${moment.type === 'HYPE' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                                        moment.type === 'CHAOS' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                                            'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'}`}>
                                    {moment.type}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Support (Donations) */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-8 flex flex-col transition-colors duration-300">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white">Recent Support</h3>
                        <Link to="/analytics/donations" className="text-sm text-mint-600 dark:text-mint-400 font-semibold flex items-center gap-1 hover:underline">
                            View All <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    <div className="space-y-4 flex-1">
                        {donationsList.slice(0, 5).map((don, i) => (
                            <div key={i} className="flex items-center gap-4 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl transition-colors">
                                <span className="text-sm font-mono text-slate-500 dark:text-slate-400">{don.time}</span>
                                <div className="flex-1">
                                    <p className="font-semibold text-slate-900 dark:text-white">{don.user}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{don.message}</p>
                                </div>
                                <span className="text-sm font-bold text-yellow-600 dark:text-yellow-500">
                                    {don.amount} bits
                                </span>
                            </div>
                        ))}
                        {donations.length === 0 && <p className="text-slate-400 text-center py-4">No donations yet.</p>}
                    </div>
                </div>

                {/* Top Contributors */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-8 lg:col-span-2 transition-colors duration-300">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white">MVP Chatters</h3>
                        <Link to="/analytics/chatters" className="text-sm text-mint-600 dark:text-mint-400 font-semibold flex items-center gap-1 hover:underline">
                            View All <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {topChatters.slice(0, 6).map((user, i) => (
                            <div key={i} className="flex items-center justify-between p-3 border border-slate-100 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-900/30 transition-colors">
                                <div className="flex items-center gap-3">
                                    <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${i === 0 ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' :
                                        i === 1 ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300' :
                                            i === 2 ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                        }`}>
                                        {user.rank}
                                    </span>
                                    <span className="font-medium text-slate-900 dark:text-white">{user.name}</span>
                                    <span>{user.badge}</span>
                                </div>
                                <span className="font-mono text-slate-600 dark:text-slate-400 font-bold">{user.score}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
};
