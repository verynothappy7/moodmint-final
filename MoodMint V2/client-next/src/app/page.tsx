"use client";

import Link from "next/link";
import { motion } from 'framer-motion';
import { ModeToggle } from "@/components/mode-toggle";
import { TrendingUp, Zap, BarChart3, Radio, Activity, Menu } from 'lucide-react';
import { Navbar } from "@/components/navbar";
import CinematicHero from "@/components/landing/CinematicHero";
import { SignInButton, SignedIn, SignedOut } from "@clerk/nextjs";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-300 overflow-hidden font-sans">
      {/* Navbar (Ported from PublicLayout) */}
      <Navbar />

      {/* Hero Section (Ported from Landing.tsx) */}
      <main className="pt-20 flex-1 relative">
        {/* Background Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-emerald-500/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />

        <section className="relative min-h-[90vh] flex items-center justify-center px-6">
          <div className="max-w-6xl mx-auto text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block py-1 px-3 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-bold tracking-wider mb-6">
                NOW IN PUBLIC BETA v2.0
              </span>
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight text-foreground">
                Turn Chat Chaos into <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500">
                  Content Gold.
                </span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
                MoodMint analyzes your Twitch chat in real-time to detect hype trains, toxic spirals, and engagement spikes. Secure more subs with data-driven predictions.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button className="w-full sm:w-auto px-8 py-4 bg-foreground text-background rounded-full font-bold text-lg hover:bg-emerald-500 hover:text-white hover:scale-105 transition-all shadow-xl flex items-center justify-center gap-2">
                  <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                    <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h2.998L22.286 11.143V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
                  </svg>
                  Connect with Twitch
                </button>
                <Link
                  href="/pricing"
                  className="w-full sm:w-auto px-8 py-4 bg-transparent border border-border text-foreground rounded-full font-bold text-lg hover:bg-secondary transition-all flex items-center justify-center gap-2"
                >
                  View Pricing
                </Link>
              </div>
            </motion.div>

            {/* Dashboard Preview Overlay */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mt-12 relative w-full"
            >
              <div className="hidden" />

              <CinematicHero />
            </motion.div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-24 bg-card/50 relative border-t border-border">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-muted-foreground">
                Everything you need to monetize chaos.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <FeatureCard
                icon={<Radio className="w-8 h-8 text-indigo-500" />}
                title="Real-Time Sentiment"
                desc="Don't just read chat, feel it. Our localized lexicon engine tracks mood swings instantly."
              />
              <FeatureCard
                icon={<Zap className="w-8 h-8 text-yellow-500" />}
                title="Smart Predictions"
                desc="AI-driven betting suggestions that pop up exactly when chat is most engaged."
              />
              <FeatureCard
                icon={<BarChart3 className="w-8 h-8 text-emerald-500" />}
                title="Post-Stream Analytics"
                desc="Deep dive into your session history. Find out exactly when you lost (or won) the crowd."
              />
            </div>
          </div>
        </section>
      </main>

      {/* Footer (Ported Link / Terms) */}
      <footer className="border-t border-border bg-secondary/20 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-muted-foreground text-sm">
            © 2025 MoodMint V2. Built for Streamers by Streamers.
          </p>
          <div className="flex items-center gap-6 text-muted-foreground text-sm">
            <Link href="/terms" className="hover:text-foreground transition-colors">Terms of Service</Link>
            <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

const FeatureCard = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
  <div className="p-8 rounded-2xl bg-card border border-border hover:border-emerald-500/50 hover:bg-secondary/50 transition-colors group">
    <div className="mb-6 p-4 rounded-xl bg-background border border-border inline-block group-hover:scale-110 transition-transform shadow-sm">
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-3 text-foreground">{title}</h3>
    <p className="text-muted-foreground leading-relaxed">
      {desc}
    </p>
  </div>
);
