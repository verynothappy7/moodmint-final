import React from 'react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, ReferenceDot } from 'recharts';
import { sessionData, donations } from '../../data/fallbackData';
import { ArrowLeft } from 'lucide-react';

export const AllDonations = () => {
    return (
        <div className="p-8">
            <Link to="/analytics" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-6 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to Analytics
            </Link>

            <h1 className="text-2xl font-bold text-slate-900 mb-2">Support History</h1>
            <p className="text-slate-500 mb-8">All donations and cheers from this session.</p>

            {/* Context Graph (Donations Only) */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
                <h3 className="font-bold text-lg text-slate-900 mb-4">Donation Timeline</h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={sessionData}>
                            <defs>
                                <linearGradient id="colorDonation" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#eab308" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#eab308" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="time" />
                            <YAxis domain={[0, 100]} />
                            <Tooltip />
                            <Area type="monotone" dataKey="score" stroke="#eab308" fill="url(#colorDonation)" />
                            {donations.map((don, i) => (
                                <ReferenceLine
                                    key={i}
                                    x={don.time}
                                    stroke="#eab308"
                                    strokeDasharray="3 3"
                                    label={{ position: 'top', value: '$$$', fill: '#eab308', fontSize: 12, fontWeight: 'bold' }}
                                />
                            ))}
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* List */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-slate-900">Time</th>
                            <th className="px-6 py-4 font-semibold text-slate-900">Supporter</th>
                            <th className="px-6 py-4 font-semibold text-slate-900">Amount</th>
                            <th className="px-6 py-4 font-semibold text-slate-900">Message</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {donations.map((don, i) => (
                            <tr key={i} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 font-mono text-slate-600">{don.time}</td>
                                <td className="px-6 py-4 font-medium text-slate-900">{don.user}</td>
                                <td className="px-6 py-4 font-bold text-yellow-600">{don.amount} bits</td>
                                <td className="px-6 py-4 text-slate-500 italic">"{don.message}"</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {donations.length === 0 && <div className="p-8 text-center text-slate-500">No donations found.</div>}
            </div>
        </div>
    );
};
