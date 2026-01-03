"use client";

import { Check, X, Crown, Zap } from 'lucide-react';
import { Navbar } from "@/components/navbar";

export default function PricingPage() {
    return (
        <div className="min-h-screen bg-background text-foreground font-sans">
            <Navbar />
            <div className="pt-32 pb-24 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-20">
                        <span className="inline-block py-1 px-3 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-bold tracking-wider mb-6">
                            EARLY ACCESS
                        </span>
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">
                            Simple Pricing for Serious Streamers
                        </h1>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                            Stop guessing what your chat is feeling. Start monetizing the chaos.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {/* Free Tier */}
                        <div className="p-8 rounded-2xl border border-border bg-card hover:border-emerald-500/50 transition-all shadow-sm">
                            <h3 className="text-xl font-bold mb-2">Rookie</h3>
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-4xl font-extrabold">$0</span>
                                <span className="text-muted-foreground">/mo</span>
                            </div>
                            <p className="text-muted-foreground mb-8 text-sm">Perfect for hobbyists getting started.</p>

                            <button className="block w-full py-3 px-6 text-center rounded-xl bg-secondary text-foreground font-bold hover:bg-emerald-500/10 hover:text-emerald-500 transition-colors mb-8 border border-transparent hover:border-emerald-500/20">
                                Start Free
                            </button>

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
                        <div className="relative p-8 rounded-2xl border-2 border-emerald-500 bg-slate-900 text-white transform md:-translate-y-4 shadow-2xl hover:scale-105 transition-transform duration-300">
                            <div className="absolute top-0 right-0 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-lg">
                                POPULAR
                            </div>
                            <h3 className="text-xl font-bold mb-2 text-white">Pro Streamer</h3>
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-4xl font-extrabold text-white">$9</span>
                                <span className="text-emerald-200/60">/mo</span>
                            </div>
                            <p className="text-emerald-100/70 mb-8 text-sm">Everything you need to grow your community.</p>

                            <button className="block w-full py-4 px-6 text-center rounded-xl bg-emerald-500 text-white font-bold hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/25 mb-4 flex items-center justify-center gap-2">
                                <Zap className="w-4 h-4 fill-current" /> Upgrade Now
                            </button>
                            <p className="text-center text-xs text-emerald-200/50 mb-8 font-mono uppercase tracking-wider">
                                Includes 7-Day Free Trial
                            </p>

                            <div className="space-y-4">
                                <Feature text="Everything in Rookie" included dark />
                                <Feature text="Unlimited History Vault" included dark />
                                <Feature text="Advanced Chaos Metrics" included dark />
                                <Feature text="CSV Data Exports" included dark />
                                <Feature text="Priority Support" included dark />
                                <Feature text="Custom Sensitivity" included dark />
                            </div>
                        </div>

                        {/* Elite Tier */}
                        <div className="p-8 rounded-2xl border border-border bg-card hover:border-emerald-500/50 transition-all shadow-sm">
                            <h3 className="text-xl font-bold mb-2">Partner</h3>
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-4xl font-extrabold">$29</span>
                                <span className="text-muted-foreground">/mo</span>
                            </div>
                            <p className="text-muted-foreground mb-8 text-sm">For organizations and massive communities.</p>

                            <button className="block w-full py-4 px-6 text-center rounded-xl bg-foreground text-background font-bold hover:bg-emerald-500 hover:text-white transition-all flex items-center justify-center gap-2 shadow-lg mb-4">
                                <Crown size={18} className="text-yellow-500 animate-pulse" />
                                Maximize Revenue
                            </button>
                            <p className="text-center text-xs text-muted-foreground mb-8 font-mono uppercase tracking-wider">
                                Includes 7-Day Free Trial
                            </p>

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
        </div>
    );
}

const Feature = ({ text, included, dark = false }: { text: string, included: boolean, dark?: boolean }) => (
    <div className={`flex items-center gap-3 ${included ? (dark ? 'text-slate-200' : 'text-foreground') : 'text-muted-foreground'}`}>
        {included ? (
            <div className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${dark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400'}`}>
                <Check className="w-3 h-3" />
            </div>
        ) : (
            <X className="w-5 h-5 opacity-50" />
        )}
        <span className="text-sm font-medium">{text}</span>
    </div>
);
