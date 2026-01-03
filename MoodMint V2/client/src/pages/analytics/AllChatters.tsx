import React from 'react';
import { Link } from 'react-router-dom';
import { topChatters } from '../../data/fallbackData';
import { ArrowLeft } from 'lucide-react';

export const AllChatters = () => {
    return (
        <div className="p-8">
            <Link to="/analytics" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-6 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to Analytics
            </Link>

            <h1 className="text-2xl font-bold text-slate-900 mb-2">All Chatters Leaderboard</h1>
            <p className="text-slate-500 mb-8">Total engagement ranking for session.</p>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-slate-900 w-24">Rank</th>
                            <th className="px-6 py-4 font-semibold text-slate-900">User</th>
                            <th className="px-6 py-4 font-semibold text-slate-900">Badge</th>
                            <th className="px-6 py-4 font-semibold text-slate-900 text-right">Engagement Score</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {topChatters.map((user, i) => (
                            <tr key={i} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 font-bold text-slate-400">#{user.rank}</td>
                                <td className="px-6 py-4 font-medium text-slate-900">{user.name}</td>
                                <td className="px-6 py-4">{user.badge}</td>
                                <td className="px-6 py-4 font-mono text-slate-600 font-bold text-right">{user.score}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
