import React from 'react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, ReferenceDot } from 'recharts';
import { sessionData, keyMoments } from '../../data/fallbackData';
import { ArrowLeft } from 'lucide-react';

export const AllMoments = () => {
    return (
        <div className="p-8">
            <Link to="/analytics" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-6 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to Analytics
            </Link>

            <h1 className="text-2xl font-bold text-slate-900 mb-2">All Key Moments</h1>
            <p className="text-slate-500 mb-8">Detailed log of every major event during the session.</p>

            {/* Context Graph */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
                <h3 className="font-bold text-lg text-slate-900 mb-4">Event Context</h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={sessionData}>
                            <defs>
                                <linearGradient id="colorSession" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="time" />
                            <YAxis domain={[0, 100]} />
                            <Tooltip />
                            <Area type="monotone" dataKey="score" stroke="#22c55e" fill="url(#colorSession)" />
                            {keyMoments.map((moment, i) => (
                                <ReferenceLine
                                    key={i}
                                    x={moment.time}
                                    stroke={
                                        moment.type === 'CHAOS' ? '#ef4444' :
                                            moment.type === 'HYPE' ? '#22c55e' : '#eab308'
                                    }
                                    strokeDasharray="3 3"
                                    label={{ position: 'top', value: moment.type, fontSize: 10 }}
                                />
                            ))}
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Big List */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-slate-900">Time</th>
                            <th className="px-6 py-4 font-semibold text-slate-900">Event Type</th>
                            <th className="px-6 py-4 font-semibold text-slate-900">Description</th>
                            <th className="px-6 py-4 font-semibold text-slate-900">Mood Score</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {keyMoments.map((moment, i) => (
                            <tr key={i} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 font-mono text-slate-600">{moment.time}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold 
                                        ${moment.type === 'HYPE' ? 'bg-green-100 text-green-700' :
                                            moment.type === 'CHAOS' ? 'bg-red-100 text-red-700' :
                                                'bg-yellow-100 text-yellow-700'}`}>
                                        {moment.type}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-slate-900 font-medium">{moment.description}</td>
                                <td className="px-6 py-4 text-slate-500">{Math.round(moment.score)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
