import { Outlet, Link } from 'react-router-dom';
import { Activity, Zap } from 'lucide-react';

export const PublicLayout = () => {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-sans selection:bg-mint-500 selection:text-white">
            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-white/10">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 bg-mint-500 rounded-lg flex items-center justify-center text-white font-bold transition-transform group-hover:scale-105">M</div>
                        <div className="flex flex-col">
                            <span className="text-xl font-bold tracking-tight leading-none text-slate-900 dark:text-white">
                                MoodMint
                            </span>
                            <span className="text-[10px] text-mint-600 dark:text-mint-400 italic font-medium leading-none mt-0.5">
                                beta
                            </span>
                        </div>
                    </Link>

                    {/* Nav Links */}
                    <Link to="/#features" className="hover:text-slate-900 dark:hover:text-white transition-colors">Features</Link>
                    <Link to="/pricing" className="hover:text-slate-900 dark:hover:text-white transition-colors">Pricing</Link>

                    {/* CTA */}
                    <div className="flex items-center gap-4">
                        {/* [WAITLIST MODE] Login Hidden 
                        <a
                            href={`${import.meta.env.VITE_SERVER_URL || 'http://localhost:3002'}/auth/twitch`}
                            className="hidden md:block text-sm font-bold text-slate-700 dark:text-white hover:text-mint-500 dark:hover:text-mint-400 transition-colors"
                        >
                            Log In
                        </a>
                        */}
                        <button
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-2.5 rounded-full text-sm font-bold hover:bg-mint-500 dark:hover:bg-mint-400 hover:text-white dark:hover:text-slate-900 transition-all transform hover:scale-105 shadow-xl flex items-center gap-2"
                        >
                            Join Beta <Zap className="w-4 h-4 fill-white dark:fill-slate-900" />
                        </button>
                    </div>
                </div>
            </nav>

            {/* Content */}
            <main className="pt-20">
                <Outlet />
            </main>

            {/* Footer */}
            <footer className="border-t border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950 py-12 mt-20">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-slate-500 text-sm">
                        © 2025 MoodMint. Built for Streamers by Streamers. <br />
                        <a href="mailto:makizenin893@gmail.com" className="hover:text-slate-900 dark:hover:text-white transition-colors">Support: makizenin893@gmail.com</a>
                    </p>
                    <div className="flex items-center gap-6 text-slate-500 text-sm">
                        <Link to="/terms" className="hover:text-slate-900 dark:hover:text-white transition-colors">Terms of Service</Link>
                        <Link to="/privacy" className="hover:text-slate-900 dark:hover:text-white transition-colors">Privacy Policy</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
};
