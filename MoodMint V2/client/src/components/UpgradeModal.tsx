import React from 'react';
import { X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface UpgradeModalProps {
    isOpen: boolean;
    onClose: () => void;
    featureName: string;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose, featureName }) => {
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                />

                {/* Modal */}
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
                >
                    {/* Header */}
                    <div className="bg-gradient-to-r from-mint-500 to-emerald-600 p-6 text-white text-center">
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <h2 className="text-2xl font-bold mb-2">Unlock {featureName}</h2>
                        <p className="text-mint-100">Upgrade to Pro to access this feature.</p>
                    </div>

                    {/* Body */}
                    <div className="p-8">
                        <div className="flex flex-col gap-3 mb-8">
                            {[
                                "Unlimited History Vault",
                                "1-Hour & 4-Hour Timeframes",
                                "CSV Data Export",
                                "Custom Analysis Sensitivity"
                            ].map((feature, i) => (
                                <div key={i} className="flex items-center gap-3 text-slate-700">
                                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-mint-100 flex items-center justify-center">
                                        <Check className="w-3 h-3 text-mint-600" />
                                    </div>
                                    <span className="font-medium">{feature}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col gap-4">
                            <a
                                href="https://buy.stripe.com/test_placeholder" // Placeholder Stripe Link
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-center transition-all transform hover:scale-[1.02] shadow-lg"
                            >
                                Upgrade Now - $9/mo
                            </a>
                            <p className="text-xs text-center text-slate-400">
                                7-day money-back guarantee. Cancel anytime.
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};
