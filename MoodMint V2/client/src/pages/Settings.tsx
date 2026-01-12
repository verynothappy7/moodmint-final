import React, { useState, useEffect } from 'react';
import { Save, Radio, CheckCircle, Activity, Shield, LineChart, HelpCircle, Play, Crown } from 'lucide-react';
import { useSocket } from '../context/SocketContext';

const InfoTooltip = ({ text }: { text: string }) => (
    <div className="group relative inline-flex items-center ml-2 cursor-help">
        <HelpCircle className="w-4 h-4 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors" />
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-64 p-3 bg-slate-900 dark:bg-slate-700 text-white text-xs rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 shadow-xl z-[100] pointer-events-none text-center leading-relaxed">
            {text}
            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[5px] border-4 border-transparent border-t-slate-900 dark:border-t-slate-700"></div>
        </div>
    </div>
);

export const Settings = () => {
    const { settings, updateSettings, triggerTestSequence, user } = useSocket();

    const [localSettings, setLocalSettings] = useState(settings);
    const [isConnected, setIsConnected] = useState(!!settings.accessToken);
    const [showSavedToast, setShowSavedToast] = useState(false);

    useEffect(() => {
        setLocalSettings(settings);
    }, [settings]);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get('connected') === 'true') {
            setIsConnected(true);
            setShowSavedToast(true);
            window.history.replaceState({}, '', '/settings');
        }
    }, []);

    const handleChange = (field: keyof typeof settings, value: any) => {
        setLocalSettings(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = () => {
        updateSettings(localSettings);
        setShowSavedToast(true);
        setTimeout(() => setShowSavedToast(false), 3000);
    };

    return (
        <div className="max-w-4xl mx-auto p-8 space-y-8 pb-20 relative">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Configure your connection and analysis preferences.</p>
                </div>
                <button
                    onClick={handleSave}
                    className="flex items-center gap-2 px-6 py-2 bg-slate-900 dark:bg-mint-600 text-white rounded-lg font-bold hover:bg-slate-800 dark:hover:bg-mint-700 transition-colors shadow-lg active:scale-95 transform text-sm"
                >
                    <Save className="w-4 h-4" />
                    Save Changes
                </button>
            </header>

            {/* Twitch Connection Card */}
            {/* Twitch Connection Card */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors duration-300">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center gap-3 bg-slate-50/50 dark:bg-slate-900/30">
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg">
                        <Radio className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900 dark:text-white">Twitch Connection</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Connect to your channel to start analyzing chat.</p>
                    </div>
                    <div className={`ml-auto px-3 py-1 rounded-full text-xs font-bold border ${isConnected ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-600'}`}>
                        {isConnected ? 'CONNECTED' : 'DISCONNECTED'}
                    </div>
                </div>

                <div className="p-6 space-y-4">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                        {isConnected
                            ? "Your Twitch account is securely connected. MoodMint is analyzing chat in real-time."
                            : "Connect securely with Twitch to enable chat analysis. No manual keys required."}
                    </p>

                    <div className="pt-2">
                        {isConnected ? (
                            <div className="flex items-center gap-3 text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 p-4 rounded-xl border border-green-100 dark:border-green-800">
                                <CheckCircle className="w-5 h-5" />
                                <span className="font-semibold">Authentication Active</span>
                            </div>
                        ) : (
                            <button
                                onClick={() => window.location.href = 'http://localhost:3002/auth/twitch'}
                                className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all bg-purple-600 text-white hover:bg-purple-700 shadow-lg shadow-purple-200 dark:shadow-purple-900/40"
                            >
                                <Radio className="w-4 h-4" />
                                Connect with Twitch
                            </button>
                        )}
                    </div>

                    {!isConnected && (
                        <p className="text-xs text-slate-400 dark:text-slate-500">
                            You will be redirected to Twitch to authorize MoodMint.
                        </p>
                    )}
                </div>
            </section>

            {/* Subscription Status */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors duration-300">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center gap-3 bg-slate-50/50 dark:bg-slate-900/30">
                    <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 rounded-lg">
                        <Crown className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900 dark:text-white">Subscription</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Manage your billing and plan details.</p>
                    </div>
                    <div className={`ml-auto px-3 py-1 rounded-full text-xs font-bold border ${user?.is_premium ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-600'}`}>
                        {user?.is_premium ? 'PRO PLAN' : 'FREE PLAN'}
                    </div>
                </div>
                <div className="p-6 flex items-center justify-between">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                        {user?.is_premium
                            ? "You are currently on the Pro Plan. Thank you for supporting MoodMint!"
                            : "Upgrade to Pro to unlock unlimited customization and support."}
                    </p>

                    {user?.is_premium ? (
                        <a
                            href="https://checkout.dodopayments.com/portal"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-lg font-bold text-sm transition-colors"
                        >
                            Manage Subscription
                        </a>
                    ) : (
                        <a href="/pricing" className="flex items-center gap-2 px-4 py-2 bg-mint-500 hover:bg-mint-600 text-white rounded-lg font-bold text-sm transition-colors shadow-lg shadow-mint-500/20">
                            Upgrade Now
                        </a>
                    )}
                </div>
            </section>

            {/* Application Settings - OBS Overlay */}
            {/* Application Settings - OBS Overlay */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors duration-300">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center gap-3 bg-slate-50/50 dark:bg-slate-900/30">
                    <div className="p-2 bg-slate-100 dark:bg-slate-700 text-[#302E31] dark:text-white rounded-lg">
                        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                            <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm0 2.18c5.42 0 9.82 4.4 9.82 9.82 0 5.42-4.4 9.82-9.82 9.82-5.42 0-9.82-4.4-9.82-9.82 0-5.42 4.4-9.82 9.82-9.82zM12 4.25c-4.28 0-7.75 3.47-7.75 7.75 0 4.28 3.47 7.75 7.75 7.75 4.28 0 7.75-3.47 7.75-7.75 0-4.28-3.47-7.75-7.75-7.75zm3.68 4.38c.64.38 1.13.98 1.34 1.68l-3.26 1.88-1.04-1.8-2.6 1.5 1.04 1.8-2.6 1.5.88 1.52 2.6-1.5 1.04 1.8 2.6-1.5-1.04-1.8 3.26-1.88c.22.7.7 1.3 1.34 1.68.75.45 1.72.2 2.17-.55.45-.75.2-1.72-.55-2.17-.75-.45-1.72-.2-2.17.55z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900 dark:text-white flex items-center">
                            Broadcast Widget (OBS)
                            <InfoTooltip text="Add this URL as a Browser Source in OBS. It connects to the live socket and renders a transparent mood gauge synced to your dashboard." />
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Add the mood gauge to your stream overlay.</p>
                    </div>
                </div>
                <div className="p-6">
                    <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                        Copy this URL and add it as a <strong>Browser Source</strong> in OBS or Streamlabs. Set dimensions to 300x200.
                    </p>
                    <div className="flex gap-2">
                        <input
                            readOnly
                            value={`${window.location.origin}/overlay`}
                            className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-mono text-slate-600 dark:text-slate-400 select-all"
                        />
                        <button
                            onClick={() => {
                                navigator.clipboard.writeText(`${window.location.origin}/overlay`);
                                alert('Copied to clipboard!');
                            }}
                            className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-lg font-bold text-sm transition-colors"
                        >
                            Copy
                        </button>
                        <button
                            onClick={triggerTestSequence}
                            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-bold text-sm transition-colors flex items-center gap-2"
                        >
                            <Play className="w-4 h-4" />
                            Test Layer
                        </button>
                    </div>
                </div>
            </section>

            {/* Analysis Configuration */}
            {/* Analysis Configuration */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors duration-300">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center gap-3 bg-slate-50/50 dark:bg-slate-900/30">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                        <LineChart className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900 dark:text-white flex items-center">
                            Analysis Sensitivity
                            <InfoTooltip text="Hype Threshold: Score > X triggers Hype. Chaos Threshold: Score < Y triggers Chaos. Adjust to match chat speed." />
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Fine-tune how the algorithm reacts to chat.</p>
                    </div>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Hype Threshold</label>
                            <span className="text-xs font-bold bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded">{localSettings.hypeThreshold}</span>
                        </div>
                        <input
                            type="range"
                            min="60"
                            max="100"
                            value={localSettings.hypeThreshold}
                            onChange={(e) => handleChange('hypeThreshold', Number(e.target.value))}
                            className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                        />
                        <p className="text-xs text-slate-400 mt-2">Score required to trigger "HYPE" events.</p>
                    </div>
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Chaos Threshold</label>
                            <span className="text-xs font-bold bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-2 py-1 rounded">{localSettings.chaosThreshold}</span>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="40"
                            value={localSettings.chaosThreshold}
                            onChange={(e) => handleChange('chaosThreshold', Number(e.target.value))}
                            className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-500"
                        />
                        <p className="text-xs text-slate-400 mt-2">Score required to trigger "CHAOS" events.</p>
                    </div>
                </div>
            </section>

            {/* Keyword Manager */}
            {/* Keyword Manager */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors duration-300">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center gap-3 bg-slate-50/50 dark:bg-slate-900/30">
                    <div className="p-2 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg">
                        <Shield className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900 dark:text-white flex items-center">
                            Safety & Keywords
                            <InfoTooltip text="Strict Mode Active: If a message contains any blocked word, the ENTIRE message is ignored to prevent context pollution." />
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Manage ignored words and safety filters.</p>
                    </div>
                </div>
                <div className="p-6">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Ignored Words / Blocklist</label>
                    <textarea
                        value={localSettings.blockedWords}
                        onChange={(e) => handleChange('blockedWords', e.target.value)}
                        className="w-full h-24 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:border-slate-400 focus:ring-2 focus:ring-slate-100 dark:focus:ring-slate-800 outline-none transition-all font-mono text-sm resize-none"
                        placeholder="Enter words to ignore, separated by commas..."
                    />
                    <p className="text-xs text-slate-400 mt-2">These words will not contribute to the mood score calculation.</p>
                </div>
            </section>

            {/* Save Toast */}
            {showSavedToast && (
                <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce">
                    <CheckCircle className="w-5 h-5 text-green-400 dark:text-green-600" />
                    <span className="font-bold">Settings Saved Successfully</span>
                </div>
            )}

            {/* Save Button */}
        </div>
    );
};
