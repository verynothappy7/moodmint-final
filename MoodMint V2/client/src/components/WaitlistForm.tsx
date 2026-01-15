import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';

export default function WaitlistForm() {
    const [email, setEmail] = useState('');
    const [position, setPosition] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Waitlister.me Configuration
    // [RICK PROXY] We now route through our own server to avoid CORS/Browser blocks
    const API_URL = `${import.meta.env.VITE_SERVER_URL || 'http://localhost:3002'}/api/waitlist`;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                // Success! Save their spot.
                // Note: Waitlister.me might return 'position', 'rank', or 'priority'
                setPosition(data.position || data.priority || data.rank || 420);
            } else {
                setError(data.error || 'Something broke. Try again.');
            }
        } catch (err) {
            console.error(err);
            setError('Server error. The internet is down or I am drunk.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md mx-auto">
            <AnimatePresence mode="wait">
                {position !== null ? (
                    // 1. SUCCESS STATE
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center p-6 bg-mint-900/20 border border-mint-500/50 rounded-xl backdrop-blur-sm"
                    >
                        <div className="flex justify-center mb-3">
                            <CheckCircle className="w-12 h-12 text-mint-400" />
                        </div>
                        <h3 className="text-2xl font-bold text-mint-400 mb-2">You're on the list!</h3>
                        <p className="text-slate-300 dark:text-slate-300">
                            Current Position: <span className="text-white font-mono text-xl font-black">#{position}</span>
                        </p>
                        <p className="text-sm text-slate-400 mt-4">
                            Check your email for your referral link to skip the line.
                        </p>
                    </motion.div>
                ) : (
                    // 2. INPUT FORM
                    <motion.form
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        onSubmit={handleSubmit}
                        className="space-y-4"
                    >
                        <div className="flex flex-col sm:flex-row gap-3">
                            <input
                                type="email"
                                required
                                placeholder="streamer@twitch.tv"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="flex-1 px-4 py-3 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-mint-500 focus:ring-2 focus:ring-mint-500/20 transition-all font-medium placeholder:text-slate-400"
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap flex items-center justify-center gap-2 shadow-lg hover:shadow-mint-500/20"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Joining...
                                    </>
                                ) : (
                                    'Join Beta'
                                )}
                            </button>
                        </div>

                        {error && (
                            <motion.p
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="text-red-400 text-sm text-center flex items-center justify-center gap-2"
                            >
                                <AlertCircle className="w-4 h-4" /> {error}
                            </motion.p>
                        )}

                        <p className="text-xs text-slate-500 dark:text-slate-500 text-center font-mono">
                            Limited spots. Batch 1 is <span className="text-mint-600 dark:text-mint-400 font-bold">92% full</span>.
                        </p>
                    </motion.form>
                )}
            </AnimatePresence>
        </div>
    );
}
