import { motion, AnimatePresence } from 'framer-motion';
import { PredictionSuggestion } from '@shared/socket-events';
import { Check, X, TrendingUp, TrendingDown } from 'lucide-react';

interface Props {
    suggestion: PredictionSuggestion['data'] | null;
    onConfirm: () => void;
    onDismiss: () => void;
}

export const PredictionToast = ({ suggestion, onConfirm, onDismiss }: Props) => {
    return (
        <AnimatePresence>
            {suggestion && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    className="fixed bottom-8 right-8 z-50 max-w-md w-full"
                >
                    <div className="bg-slate-800 border-2 border-mint-500 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
                        {/* Background Pulse */}
                        <div className={`absolute inset-0 opacity-10 ${suggestion.type === 'hype' ? 'bg-mint-500' : 'bg-red-500'} animate-pulse`} />

                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-2">
                                <div className={`p-2 rounded-lg ${suggestion.type === 'hype' ? 'bg-mint-500/20 text-mint-400' : 'bg-red-500/20 text-red-400'}`}>
                                    {suggestion.type === 'hype' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                                </div>
                                <h3 className="font-bold text-white text-lg">Smart Prediction</h3>
                            </div>

                            <p className="text-slate-300 mb-4">{suggestion.title}</p>

                            <div className="flex gap-2 text-xs text-slate-500 mb-4 font-mono">
                                <span>⏱ {suggestion.duration}s</span>
                                <span>•</span>
                                <span> Outcomes: {suggestion.outcomes.join(' / ')}</span>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={onConfirm}
                                    className="flex-1 bg-mint-600 hover:bg-mint-500 text-white font-bold py-2 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
                                >
                                    <Check size={18} /> Confirm
                                </button>
                                <button
                                    onClick={onDismiss}
                                    className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold py-2 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
                                >
                                    <X size={18} /> Dismiss
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
