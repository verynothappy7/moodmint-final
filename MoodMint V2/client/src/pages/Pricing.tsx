import { Check, X, Crown } from 'lucide-react';

export const Pricing = () => {
    return (
        <div className="py-24 bg-white dark:bg-slate-900 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-20">
                    <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
                        Public Preview Pricing
                    </h2>
                    <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
                        Join the beta. Shape the future. Start monetizing the chaos.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
                    {/* Free Tier */}
                    <div className="flex flex-col p-8 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 transition-all">
                        <div className="flex-1">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Rookie</h3>
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-4xl font-extrabold text-slate-900 dark:text-white">Free</span>
                            </div>
                            <p className="text-slate-600 dark:text-slate-400 mb-8 text-sm">Permissible for hobbyists getting started.</p>
                        </div>

                        <a
                            href={`${import.meta.env.VITE_SERVER_URL || 'http://localhost:3002'}/auth/twitch`}
                            className="block w-full py-3 px-6 text-center rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white font-bold hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors mb-8"
                        >
                            Start Free
                        </a>

                        <div className="space-y-4">
                            <Feature text="Real-time Mood Score" included />
                            <Feature text="Basic Sentiment Analysis" included />
                            <Feature text="10 Minute History" included />
                            <Feature text="Hype Train Detection" included />
                            <Feature text="Export Data" included={false} />
                            <Feature text="Custom Alerts" included={false} />
                        </div>
                    </div>

                    {/* Pro Tier */}
                    <div className="relative flex flex-col p-8 rounded-2xl border-2 border-mint-500 bg-slate-900 dark:bg-slate-800 text-white transform md:-translate-y-4 shadow-2xl">
                        <div className="absolute top-0 right-0 bg-mint-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-lg">
                            POPULAR
                        </div>
                        <div className="flex-1">
                            <h3 className="text-xl font-bold text-white mb-2">Pro Streamer</h3>
                            <div className="flex flex-col items-start gap-0 mb-6">
                                <span className="text-xl font-bold text-mint-200 line-through opacity-70">$9/mo</span>
                                <span className="text-4xl font-extrabold text-white">Free</span>
                            </div>
                            <p className="text-mint-100 mb-8 text-sm">7-day free trial, then $9/mo.</p>
                        </div>

                        <a
                            href="https://buy.stripe.com/test_placeholder"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-full py-4 px-6 text-center rounded-xl bg-mint-500 text-white font-bold hover:bg-mint-400 hover:scale-105 transition-all shadow-lg shadow-mint-500/25 mb-8"
                        >
                            Start 7-Day Free Trial
                        </a>

                        <div className="space-y-4">
                            <Feature text="Everything in Rookie" included darkCard />
                            <Feature text="Unlimited History Vault" included darkCard />
                            <Feature text="Advanced Chaos Metrics" included darkCard />
                            <Feature text="CSV Data Exports" included darkCard />
                            <Feature text="Priority Support" included darkCard />
                            <Feature text="Custom Sensitivity" included darkCard />
                        </div>
                    </div>

                    {/* Elite Tier */}
                    <div className="flex flex-col p-8 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 transition-all">
                        <div className="flex-1">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Partner</h3>
                            <div className="flex flex-col items-start gap-0 mb-6">
                                <span className="text-xl font-bold text-slate-400 line-through opacity-70">$29/mo</span>
                                <span className="text-4xl font-extrabold text-slate-900 dark:text-white">Free</span>
                            </div>
                            <p className="text-slate-600 dark:text-slate-400 mb-8 text-sm">7-day free trial, then $29/mo.</p>
                        </div>
                        {/* Duplicate paragraph removed from here */}

                        <a
                            href="https://buy.stripe.com/test_partner_link"
                            className="block w-full py-4 px-6 text-center rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold hover:bg-slate-800 dark:hover:bg-slate-100 transition-all flex items-center justify-center gap-2 mb-8"
                        >
                            <Crown size={18} className="text-yellow-500 dark:text-yellow-600" />
                            Start 7-Day Free Trial
                        </a>

                        <div className="space-y-4">
                            <Feature text="Everything in Pro" included />
                            <Feature text="Dedicated Server Resources" included />
                            <Feature text="Custom API Access" included />
                            <Feature text="White-label Reports" included />
                            <Feature text="24/7 Account Manager" included />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// darkCard prop specifically for the Pro card which is always dark (mostly) 
// or maybe we adjust it. The Pro card is hardcoded to bg-slate-900 in light mode.
// In dark mode we kept it dark. So text is always white/light.
const Feature = ({ text, included, darkCard = false }: { text: string, included: boolean, darkCard?: boolean }) => (
    <div className={`flex items-center gap-3 ${included ? (darkCard ? 'text-slate-200' : 'text-slate-700 dark:text-slate-300') : 'text-slate-400'}`}>
        {included ? (
            <div className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${darkCard ? 'bg-mint-500/20 text-mint-400' : 'bg-mint-100 dark:bg-mint-900/30 text-mint-600 dark:text-mint-400'}`}>
                <Check className="w-3 h-3" />
            </div>
        ) : (
            <X className="w-5 h-5 opacity-50" />
        )}
        <span className="text-sm font-medium">{text}</span>
    </div>
);
