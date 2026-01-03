import React from 'react';
import { Link } from 'react-router-dom';
import {
    Bell,
    Smile,
    ShieldCheck,
    TrendingUp,
    Activity,
    Youtube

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
import { useSocket } from '../context/SocketContext';
import { PredictionToast } from '../components/PredictionToast';
import { UpgradeModal } from '../components/UpgradeModal';
import { ThemeToggle } from '../components/ThemeToggle'; // Added Toggle
import { useState } from 'react';

export const Dashboard = () => {
    const { moodData, moodHistory, suggestion, confirmPrediction, dismissSuggestion, fetchHistory, user } = useSocket();
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [upgradeFeature, setUpgradeFeature] = useState('');

    const handleTimeframeClick = (label: string, value: string) => {
        // [RICK PROTOCOL] Feature Gating
        if (label === '1H') {
            // Check if user is premium
            // Note: If user is null (not logged in), we also treat as non-premium for now
            if (!user?.is_premium) {
                setUpgradeFeature('1-Hour History');
                setShowUpgradeModal(true);
                return;
            }
        }
        fetchHistory(value);
    };

    // Calculate mood color based on score
    const getMoodColor = (score: number) => {
        if (score >= 60) return '#22c55e'; // Green
        if (score >= 40) return '#eab308'; // Yellow
        return '#ef4444'; // Red
    };

    const moodColor = getMoodColor(moodData.score);

    return (
        <>
            {/* Header */}
            <header className="h-20 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-8 transition-colors duration-300">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Overview</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Real-time chat sentiment analysis</p>
                </div>
                <div className="flex items-center gap-6">
                    <Link to="/home" className="hidden md:flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-slate-700/50 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors group relative">
                        <Youtube className="w-4 h-4 text-red-600" />
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">YouTube Integration</span>
                    </Link>


                    <button className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                        <Bell className="w-6 h-6" />
                    </button>
                    <div className="h-10 w-10 bg-slate-100 dark:bg-slate-700 rounded-full border border-slate-200 dark:border-slate-700"></div>
                </div>
            </header>

            {/* Dashboard Grid */}
            <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Mood Score Card */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-8 flex flex-col items-center justify-center text-center transition-colors duration-300">
                    <h3 className="text-slate-500 dark:text-slate-400 font-medium mb-4">Current Mood Score</h3>
                    <div className="relative w-48 h-48 mb-4">
                        {/* SVG Gauge */}
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" fill="none" stroke="#f1f5f9" className="dark:stroke-slate-700" strokeWidth="10" />
                            <circle
                                cx="50"
                                cy="50"
                                r="45"
                                fill="none"
                                stroke={moodColor}
                                strokeWidth="10"
                                strokeDasharray="283"
                                strokeDashoffset={283 - (283 * moodData.score / 100)}
                                strokeLinecap="round"
                                style={{ transition: 'stroke-dashoffset 0.5s ease, stroke 0.5s ease' }}
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center flex-col">
                            <span className="text-6xl font-extrabold text-slate-900 dark:text-white tracking-tighter" style={{ color: moodColor }}>
                                {Math.round(moodData.score)}
                            </span>
                            <span className={`font-bold text-sm px-2 py-0.5 rounded-full mt-1 ${moodData.score >= 50 ? 'bg-mint-50 dark:bg-mint-900/30 text-mint-600 dark:text-mint-400' : 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400'}`}>
                                {moodData.score >= 50 ? 'POSITIVE' : 'NEGATIVE'}
                            </span>
                        </div>
                    </div>
                    <p className="text-slate-400 text-sm flex items-center justify-center gap-1">
                        <Activity className="w-3 h-3" />
                        Trend: {moodData.trend}
                    </p>
                </div>

                {/* Main Chart Card */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-8 transition-colors duration-300">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Mood History</h3>
                            <p className="text-slate-500 dark:text-slate-400 text-sm">Real-time session</p>
                        </div>
                        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
                            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
                                {[
                                    { label: '1m', value: '1m' },
                                    { label: '5m', value: '5m' },
                                    { label: '15m', value: '15m' },
                                    { label: '1H', value: '1h' },
                                ].map((opt) => (
                                    <button
                                        key={opt.label}
                                        onClick={() => handleTimeframeClick(opt.label, opt.value)}
                                        className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${opt.label === '1H' && !user?.is_premium ? 'text-amber-600 bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/20 dark:text-amber-500' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 hover:shadow-sm'}`}
                                    >
                                        {opt.label} {opt.label === '1H' && !user?.is_premium && <span>🔒</span>}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={moodHistory}>
                                <defs>
                                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="5 5" vertical={false} stroke="#e2e8f0" strokeOpacity={0.5} />
                                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                                <YAxis hide domain={[0, 100]} />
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
                                    stroke="#22c55e"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorScore)"
                                    isAnimationActive={false}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Stat Cards */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors duration-300">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Chat Status</p>
                            <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
                                {moodData.chaos_trigger ? 'CHAOS' : 'Normal'}
                            </p>
                            <p className={`${moodData.chaos_trigger ? 'text-red-500' : 'text-emerald-500'} text-sm font-medium mt-1`}>
                                {moodData.chaos_trigger ? 'High velocity detected' : 'Steady flow'}
                            </p>
                        </div>
                        <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl text-slate-400 dark:text-slate-500">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors duration-300">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Dominant Emote</p>
                            <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2 truncate max-w-[140px]">
                                {moodData.dominant_emote || '-'}
                            </p>
                            <p className="text-slate-400 text-sm font-medium mt-1">Most frequent</p>
                        </div>
                        <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl text-slate-400 dark:text-slate-500">
                            <Smile className="w-6 h-6" />
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors duration-300">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Interventions</p>
                            <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">0</p>
                            <p className="text-emerald-500 text-sm font-medium mt-1">All systems normal</p>
                        </div>
                        <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl text-slate-400 dark:text-slate-500">
                            <ShieldCheck className="w-6 h-6" />
                        </div>
                    </div>
                </div>

            </div>

            {/* Prediction Toast */}
            <PredictionToast
                suggestion={suggestion}
                onConfirm={confirmPrediction}
                onDismiss={dismissSuggestion}
            />

            <UpgradeModal
                isOpen={showUpgradeModal}
                onClose={() => setShowUpgradeModal(false)}
                featureName={upgradeFeature}
            />
        </>
    );
};
