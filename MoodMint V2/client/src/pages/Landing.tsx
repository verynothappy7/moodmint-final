import { motion } from 'framer-motion';
import { TrendingUp, Zap, BarChart3, Radio, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LandingDemo } from '../components/LandingDemo';
import WaitlistForm from '../components/WaitlistForm';

export const Landing = () => {
    const authUrl = `${import.meta.env.VITE_SERVER_URL || 'http://localhost:3002'}/auth/twitch`;

    return (
        <div className="overflow-hidden">
            {/* Hero Section */}
            <section className="relative min-h-[90vh] flex items-center justify-center px-6">
                {/* Background Glows */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-mint-500/20 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

                <div className="max-w-6xl mx-auto text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="inline-block py-1 px-3 rounded-full bg-mint-500/10 border border-mint-500/20 text-mint-600 dark:text-mint-400 text-xs font-bold tracking-wider mb-6">
                            NOW IN PUBLIC BETA
                        </span>
                        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight text-slate-900 dark:text-white">
                            The AI Producer That <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-mint-500 via-emerald-400 to-teal-500 dark:from-mint-400 dark:via-emerald-300 dark:to-teal-400">
                                Never Blinks.
                            </span>
                        </h1>
                        <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                            Humans miss the moment. MoodMint captures it. Our <strong className="text-slate-900 dark:text-white">Velocity-Based Trigger System</strong> detects the exact micro-second chat starts panicking and launches a prediction before the outcome happens.
                        </p>

                        <div className="flex items-center justify-center gap-6 mb-10 text-sm font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                3x Engagement
                            </span>
                            <span className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                                0x Hallucinations
                            </span>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            {/* [WAITLIST MODE] Login Disabled 
                            <a
                                href={authUrl}
                                className="w-full sm:w-auto px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-full font-bold text-lg hover:bg-slate-800 dark:hover:bg-mint-400 hover:scale-105 transition-all shadow-xl flex items-center justify-center gap-2"
                            >
                                <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                                    <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h2.998L22.286 11.143V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
                                </svg>
                                Connect with Twitch
                            </a> 
                            */}

                            {/* Waitlist Form Insertion */}
                            <WaitlistForm />

                            {/* 
                            <Link
                                to="/pricing"
                                className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 rounded-full font-bold text-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-all flex items-center justify-center gap-2"
                            >
                                View Pricing
                            </Link> 
                            */}
                        </div>
                    </motion.div>

                    {/* Dashboard Preview Overlay */}
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="mt-20 relative"
                    >
                        {/* CSS Mockup Container */}
                        <div className="bg-slate-800 rounded-xl border border-white/10 p-2 shadow-2xl max-w-4xl mx-auto rotate-x-12 transform perspective-1000">
                            <div className="bg-slate-900 rounded-lg overflow-hidden aspect-video relative flex items-center justify-center border border-white/5">
                                <LandingDemo />
                            </div>
                        </div>
                        <p className="text-center text-slate-500 dark:text-slate-400 text-xs mt-4 font-mono opacity-80">
                            Interactive Demo • Actual interface adjusts to your data
                        </p>
                    </motion.div>
                </div>
            </section >

            {/* Features Grid */}
            < section id="features" className="py-24 bg-white dark:bg-slate-950 relative border-t border-slate-200 dark:border-slate-800" >
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">
                            Everything you need to monetize chaos.
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <FeatureCard
                            icon={<Radio className="w-8 h-8 text-indigo-500 dark:text-indigo-400" />}
                            title="Real-Time Sentiment"
                            desc="Don't just read chat, feel it. Our localized lexicon engine tracks mood swings instantly."
                        />
                        <FeatureCard
                            icon={<Zap className="w-8 h-8 text-yellow-500 dark:text-yellow-400" />}
                            title="Smart Predictions"
                            desc="AI-driven betting suggestions that pop up exactly when chat is most engaged."
                        />
                        <FeatureCard
                            icon={<BarChart3 className="w-8 h-8 text-emerald-500 dark:text-emerald-400" />}
                            title="Post-Stream Analytics"
                            desc="Deep dive into your session history. Find out exactly when you lost (or won) the crowd."
                        />
                    </div>
                </div>
            </section >
        </div >
    );
};

const FeatureCard = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
    <div className="p-8 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:bg-white/10 transition-colors group">
        <div className="mb-6 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-none inline-block group-hover:scale-110 transition-transform shadow-sm">
            {icon}
        </div>
        <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">{title}</h3>
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            {desc}
        </p>
    </div>
);
