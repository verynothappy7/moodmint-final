"use client";

import Link from "next/link";
import { Zap } from 'lucide-react';
import { ModeToggle } from "@/components/mode-toggle";

export function Navbar() {
    return (
        <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border">
            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-bold transition-transform group-hover:scale-105">M</div>
                    <span className="text-xl font-bold tracking-tight text-foreground">
                        MoodMint
                    </span>
                </Link>

                {/* Nav Links */}
                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
                    <Link href="/#features" className="hover:text-foreground transition-colors">Features</Link>
                    <Link href="/pricing" className="hover:text-foreground transition-colors">Pricing</Link>
                    <Link href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link>
                    <a href="https://github.com/makizenin893-sys/mintmood" target="_blank" className="hover:text-foreground transition-colors">GitHub</a>
                </div>

                {/* Right Side */}
                <div className="flex items-center gap-4">
                    <ModeToggle />

                    {/* Auth */}
                    {/* Mocked Button as requested for visual test */}
                    <button className="bg-foreground text-background px-5 py-2.5 rounded-full text-sm font-bold hover:bg-emerald-500 hover:text-white transition-all transform hover:scale-105 shadow-xl flex items-center gap-2">
                        Get Started <Zap className="w-4 h-4 fill-current" />
                    </button>
                </div>
            </div>
        </nav>
    );
}
