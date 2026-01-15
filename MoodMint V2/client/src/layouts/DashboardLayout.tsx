import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    BarChart2,
    Settings,
    HelpCircle,
    Home,
    Activity,
    Bug
} from 'lucide-react';
import { useSocket } from '../context/SocketContext';

export const DashboardLayout = () => {
    const { connected } = useSocket();
    const location = useLocation();

    const isActive = (path: string) => location.pathname === path;

    return (
        <div className="bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white h-screen flex overflow-hidden font-sans transition-colors duration-300">
            {/* Sidebar */}
            <aside className="w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 hidden md:flex flex-col transition-colors duration-300">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                    <div className="w-8 h-8 bg-mint-500 rounded-lg flex items-center justify-center text-white font-bold">M</div>
                    <div className="flex flex-col">
                        <span className="font-bold text-xl tracking-tight leading-none text-slate-900 dark:text-white">MoodMint</span>
                        <span className="text-[10px] text-mint-600 dark:text-mint-400 italic font-medium leading-none mt-0.5">
                            beta
                        </span>

                    </div>
                </div>
                <nav className="flex-1 p-4 flex flex-col gap-1">
                    <Link
                        to="/home"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${isActive('/home')
                            ? 'bg-mint-50 dark:bg-mint-900/20 text-mint-600 dark:text-mint-400 font-semibold'
                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                            }`}
                    >
                        <Home className="w-5 h-5" />
                        Home
                    </Link>
                    <Link
                        to="/dashboard"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${isActive('/dashboard') || isActive('/')
                            ? 'bg-mint-50 dark:bg-mint-900/20 text-mint-600 dark:text-mint-400 font-semibold'
                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                            }`}
                    >
                        <LayoutDashboard className="w-5 h-5" />
                        Dashboard
                    </Link>
                    <Link
                        to="/analytics"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${isActive('/analytics')
                            ? 'bg-mint-50 dark:bg-mint-900/20 text-mint-600 dark:text-mint-400 font-semibold'
                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                            }`}
                    >
                        <BarChart2 className="w-5 h-5" />
                        Analytics
                    </Link>

                    <div className="pt-4 pb-2 border-t border-slate-100 dark:border-slate-700 mt-4 mb-2">
                        <span className="px-4 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Configuration</span>
                    </div>
                    <Link
                        to="/settings"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${isActive('/settings')
                            ? 'bg-mint-50 dark:bg-mint-900/20 text-mint-600 dark:text-mint-400 font-semibold'
                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                            }`}
                    >
                        <Settings className="w-5 h-5" />
                        Settings
                    </Link>

                    {/* Push Help to bottom */}
                    <Link
                        to="/help"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${isActive('/help')
                            ? 'bg-mint-50 dark:bg-mint-900/20 text-mint-600 dark:text-mint-400 font-semibold'
                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                            }`}
                    >
                        <HelpCircle className="w-5 h-5" />
                        Help
                    </Link>

                    {/* TODO: Update this email address before full launch */}
                    <a
                        href="mailto:makizenin893@gmail.com?subject=Beta%20Bug%20Report"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-900/10 hover:text-rose-600 dark:hover:text-rose-400 transition-colors mt-auto"
                    >
                        <Bug className="w-5 h-5" />
                        Report
                    </a>
                </nav>
                <div className="p-6">
                    <div className="bg-slate-900 dark:bg-slate-950 rounded-xl p-4 text-white">
                        <p className="text-xs text-slate-400 mb-1">Status</p>
                        <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${connected ? 'bg-mint-500 animate-pulse' : 'bg-red-500'}`}></span>
                            <span className="font-medium text-sm">{connected ? 'Live Analysis' : 'Connecting...'}</span>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col overflow-y-auto bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
                <Outlet />
            </main>
        </div>
    );
};
