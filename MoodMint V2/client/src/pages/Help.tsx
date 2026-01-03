import React from 'react';
import { HelpCircle, AlertTriangle, Zap, Activity, Info, BarChart2 } from 'lucide-react';

export const Help = () => {
    return (
        <div className="max-w-4xl mx-auto p-8 space-y-12 pb-20">
            <header>
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg">
                        <HelpCircle className="w-6 h-6" />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Help & Documentation</h1>
                </div>
                <p className="text-lg text-slate-500 dark:text-slate-400">Everything you need to know to master MoodMint.</p>
            </header>

            {/* Quick Legend */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors duration-300">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <BarChart2 className="w-5 h-5 text-slate-400" />
                        Visual Legend
                    </h2>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-start gap-4 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800">
                        <div className="p-2 bg-green-200 dark:bg-green-800 text-green-700 dark:text-green-300 rounded-full">
                            <Zap className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-green-900 dark:text-green-300">Hype State</h3>
                            <p className="text-sm text-green-700 dark:text-green-400 mt-1">Triggered when mood &gt; 80. Chat is moving fast with positive emotes (POG, W).</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-4 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800">
                        <div className="p-2 bg-red-200 dark:bg-red-800 text-red-700 dark:text-red-300 rounded-full">
                            <AlertTriangle className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-red-900 dark:text-red-300">Chaos State</h3>
                            <p className="text-sm text-red-700 dark:text-red-400 mt-1">Triggered when mood &lt; 20. High negativity or panic emotes (LUL, FAIL).</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-4 p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800">
                        <div className="p-2 bg-blue-200 dark:bg-blue-800 text-blue-700 dark:text-blue-300 rounded-full">
                            <Activity className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-blue-900 dark:text-blue-300">Neutral Flow</h3>
                            <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">Mood between 20-80. Normal conversation flow.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Integration Guide */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors duration-300">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2 bg-gradient-to-r from-purple-50 to-white dark:from-purple-900/20 dark:to-slate-800">
                    <Zap className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Twitch Integration Guide</h2>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                    {/* Phase 1 */}
                    <div className="p-6 md:flex gap-6">
                        <div className="flex-shrink-0 mb-4 md:mb-0">
                            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg flex items-center justify-center font-bold text-lg">1</div>
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Register Application</h3>
                            <div className="prose prose-sm text-slate-500 dark:text-slate-400 max-w-none">
                                <ol className="list-decimal pl-4 space-y-2">
                                    <li>Go to the <a href="https://dev.twitch.tv/console" target="_blank" rel="noopener noreferrer" className="text-purple-600 dark:text-purple-400 font-medium hover:underline">Twitch Developer Console</a>.</li>
                                    <li>Click <strong>Register Your Application</strong>.</li>
                                    <li>Name it <code>MoodMint</code>.</li>
                                    <li>Set OAuth Redirect URLs to <code>http://localhost:5173</code>.</li>
                                    <li>Select Category: <strong>Broadcaster Suite</strong>.</li>
                                    <li>Click Create, then Manage to copy your <strong>Client ID</strong>.</li>
                                </ol>
                            </div>
                        </div>
                    </div>

                    {/* Phase 2 */}
                    <div className="p-6 md:flex gap-6">
                        <div className="flex-shrink-0 mb-4 md:mb-0">
                            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg flex items-center justify-center font-bold text-lg">2</div>
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Generate Access Token</h3>
                            <div className="prose prose-sm text-slate-500 dark:text-slate-400 max-w-none">
                                <p className="mb-2">We need a token to read chat on your behalf.</p>
                                <ol className="list-decimal pl-4 space-y-2">
                                    <li>Use a tool like <a href="https://twitchtokengenerator.com" target="_blank" rel="noopener noreferrer" className="text-purple-600 dark:text-purple-400 font-medium hover:underline">Twitch Token Generator</a>.</li>
                                    <li>Select Custom Scope: Check <code>chat:read</code> (and <code>chat:edit</code> if you want the bot to reply).</li>
                                    <li>Click Generate and authorize with your Twitch account.</li>
                                    <li>Copy the <strong>Access Token</strong> (usually starts with <code>oauth:...</code>).</li>
                                </ol>
                            </div>
                        </div>
                    </div>

                    {/* Phase 3 */}
                    <div className="p-6 md:flex gap-6">
                        <div className="flex-shrink-0 mb-4 md:mb-0">
                            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg flex items-center justify-center font-bold text-lg">3</div>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Connect in Settings</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Go to the <strong>Settings Page</strong> in MoodMint, paste your Client ID and Access Token, and hit Connect. You should see the status turn green!</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                    <Info className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                    Frequently Asked Questions
                </h2>
                <div className="space-y-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 transition-colors">
                        <h3 className="font-bold text-slate-900 dark:text-white mb-2">How do I connect my Twitch account?</h3>
                        <p className="text-slate-600 dark:text-slate-400">Go to the <span className="font-semibold">Settings</span> page. You'll need your Twitch Client ID and a User Access Token. Once entered, click "Connect" to start the analysis engine.</p>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 transition-colors">
                        <h3 className="font-bold text-slate-900 dark:text-white mb-2">Is the data saved forever?</h3>
                        <p className="text-slate-600 dark:text-slate-400">Currently, data is <strong>ephemeral</strong> (session-only). If you refresh the page or restart the server, the data is reset. We are working on a "History Vault" for future versions to save your streams.</p>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 transition-colors">
                        <h3 className="font-bold text-slate-900 dark:text-white mb-2">Can I customize the triggers?</h3>
                        <p className="text-slate-600 dark:text-slate-400">Yes! In Settings, you can adjust the <strong>Sensitivity Sliders</strong>. Raising the "Hype Threshold" makes it harder to trigger Hype events, while lowering "Chaos Threshold" makes the AI more tolerant of negativity.</p>
                    </div>
                </div>
            </section>

            {/* Troubleshooting */}
            <section className="bg-slate-900 dark:bg-slate-950 text-slate-300 rounded-2xl p-8 border border-transparent dark:border-slate-800">
                <h2 className="text-white text-xl font-bold mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-400" />
                    Troubleshooting
                </h2>
                <div className="space-y-4">
                    <p><strong className="text-white">Stream says "Disconnected":</strong> Check if the server is running (`npm run dev` in server folder). Also verify your Token hasn't expired.</p>
                    <p><strong className="text-white">Graph not moving:</strong> Ensure your Twitch channel is live or people are chatting. The engine needs chat messages to calculate score.</p>
                </div>
            </section>
        </div>
    );
};
