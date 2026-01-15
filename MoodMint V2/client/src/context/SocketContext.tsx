import React, { createContext, useContext, useEffect, useState, useRef, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import {
    MoodUpdate,
    InterventionAlert,
    PredictionSuggestion,
    ServerToClientEvents
} from '@shared/socket-events';

interface SocketContextType {
    connected: boolean;
    moodData: MoodUpdate['data'];
    moodHistory: { time: string; score: number }[];
    alert: InterventionAlert['data'] | null;
    suggestion: PredictionSuggestion['data'] | null;
    confirmPrediction: () => void;
    dismissSuggestion: () => void;
    updateSettings: (newSettings: Partial<SettingsState>) => void;
    fetchHistory: (resolution: string) => void;
    triggerTestSequence: () => void;
    settings: SettingsState;
    user: { twitch_id: string, is_premium: boolean } | null;
    isLoadingAuth: boolean;
}

export interface SettingsState {
    clientId: string;
    accessToken: string;
    hypeThreshold: number;
    chaosThreshold: number;
    smoothingWindow: number; // ms
    blockedWords: string;
}

const DEFAULT_SETTINGS: SettingsState = {
    clientId: '',
    accessToken: '',
    hypeThreshold: 80,
    chaosThreshold: 20,
    smoothingWindow: 5000,
    blockedWords: 'badword, spam, spoiler'
};

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
    const [connected, setConnected] = useState(false);
    const [settings, setSettings] = useState<SettingsState>(DEFAULT_SETTINGS);

    const [moodData, setMoodData] = useState<MoodUpdate['data']>({
        score: 50,
        trend: 'stable',
        dominant_emote: '-',
        chaos_trigger: false
    });
    const [moodHistory, setMoodHistory] = useState<{ time: string; score: number }[]>([]);
    const [alert, setAlert] = useState<InterventionAlert['data'] | null>(null);
    const [suggestion, setSuggestion] = useState<PredictionSuggestion['data'] | null>(null);
    const [user, setUser] = useState<{ twitch_id: string, is_premium: boolean } | null>(null);

    const [isLoadingAuth, setIsLoadingAuth] = useState(true);

    // Store socket instance for imperative calls
    const socketRef = useRef<Socket | null>(null);

    // Helper to format time for chart
    const getTimeString = () => {
        const d = new Date();
        return `${d.getHours()}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`;
    };

    useEffect(() => {
        const useMock = import.meta.env.VITE_USE_MOCK === 'true';
        // Note: We use socketRef now instead of local let socket

        // [RICK PROTOCOL] Hydrate Identity
        const fetchIdentity = async () => {
            // [RICK PROTOCOL] Check for Token in URL (Stranded Astronaut Fix)
            // [RICK PROTOCOL] Check for Token in URL (Stranded Astronaut Fix)
            // [RICK PROTOCOL] Check for Token in URL (Stranded Astronaut Fix)
            const params = new URLSearchParams(window.location.search);
            const urlToken = params.get('token');
            const storedToken = localStorage.getItem('twitch_token'); // Lifting up

            if (urlToken) {
                console.log('[Auth] Token seized from URL:', urlToken);
                localStorage.setItem('twitch_token', urlToken);
                setSettings(prev => ({ ...prev, accessToken: urlToken }));
                // Clean URL
                window.history.replaceState({}, document.title, window.location.pathname);
            } else {
                // Check LocalStorage
                if (storedToken) {
                    setSettings(prev => ({ ...prev, accessToken: storedToken }));
                }
            }

            if (useMock) {
                // Mock Mode Logic
                console.log('[MoodMint] Using MOCK mode context');
                setConnected(true);
                setUser({ twitch_id: 'mock_user', is_premium: true });
                setIsLoadingAuth(false);

                // Start Mock Loop
                let tick = 0;
                const interval = setInterval(() => {
                    tick++;
                    const newScore = Math.max(0, Math.min(100, 50 + 40 * Math.sin(tick * 0.2) + (Math.random() * 10 - 5)));

                    const newData = {
                        score: newScore,
                        trend: newScore > moodData.score ? 'rising' : 'falling' as any,
                        dominant_emote: newScore > 80 ? 'POG' : newScore < 20 ? 'LUL' : 'KEKW',
                        chaos_trigger: newScore < 20
                    };

                    setMoodData(newData);
                    setMoodHistory(prev => {
                        const newHist = [...prev, { time: getTimeString(), score: newScore }];
                        return newHist.slice(-60);
                    });

                    if (tick === 2) {
                        setSuggestion({
                            title: "POLL: Streamer beat boss?",
                            outcomes: ["YES (Believers)", "NO (Doubters)"],
                            duration: 60,
                            type: 'doubt'
                        });
                    }
                }, 1000);
                return () => clearInterval(interval);
            }

            try {
                // Get token from updated settings or local storage
                const tokenToUse = urlToken || storedToken || settings.accessToken;

                const res = await fetch(`${import.meta.env.VITE_SERVER_URL || 'http://localhost:3002'}/api/me`, {
                    headers: {
                        'Authorization': `Bearer ${tokenToUse}`
                    }
                });

                if (res.ok) {
                    const userData = await res.json();
                    setUser(userData);
                    setConnected(true);
                    console.log('[Auth] Identity Verified:', userData);
                } else {
                    throw new Error('Auth fetch failed: ' + res.status);
                }
            } catch (e) {
                console.error('[Auth] Failed to hydrate identity:', e);
                // [DEV FALLBACK] If auth fails locally (no cookie), let them in anyway so they can see the Replay data
                if (import.meta.env.DEV) {
                    console.warn('[Auth] Dev mode detected: Using fallback identity.');
                    setUser({ twitch_id: 'dev_user', is_premium: true });
                    setConnected(true);
                }
            } finally {
                setIsLoadingAuth(false);
            }
        };

        fetchIdentity();

        if (!useMock) {
            socketRef.current = io(import.meta.env.VITE_SERVER_URL || 'http://localhost:3001');
            const socket = socketRef.current;

            socket.on('connect', () => setConnected(true));
            socket.on('disconnect', () => setConnected(false));

            socket.on('mood_update', (payload: any) => {
                const data = payload.data || payload;
                setMoodData(data);
                setMoodHistory(prev => {
                    const newHist = [...prev, { time: getTimeString(), score: data.score }];
                    return newHist.slice(-30);
                });
            });

            socket.on('intervention_alert', (payload: any) => {
                setAlert(payload.data || payload);
                setTimeout(() => setAlert(null), 5000);
            });

            socket.on('prediction_suggestion', (payload: any) => {
                setSuggestion(payload.data || payload);
            });
        }

        return () => {
            if (socketRef.current) socketRef.current.disconnect();
        };
    }, []);

    const confirmPrediction = () => {
        console.log("Confirmed prediction:", suggestion);
        setSuggestion(null);
    };

    const updateSettings = (newSettings: Partial<SettingsState>) => {
        setSettings(prev => ({ ...prev, ...newSettings }));
        console.log("Settings Updated:", newSettings);
    };

    const fetchHistory = async (resolution: string) => {
        if (import.meta.env.VITE_USE_MOCK === 'true') return;

        try {
            const res = await fetch(`${import.meta.env.VITE_SERVER_URL || 'http://localhost:3002'}/api/moods/history?resolution=${resolution}`);
            if (!res.ok) throw new Error('Failed to fetch history');

            const data = await res.json();
            const formatted = data.map((d: any) => {
                const date = new Date(d.timestamp);
                return {
                    time: `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`,
                    score: d.score
                };
            });
            setMoodHistory(formatted);
        } catch (err) {
            console.error('[Socket] History fetch failed:', err);
        }
    };

    const triggerTestSequence = () => {
        if (socketRef.current) {
            socketRef.current.emit('test-overlay');
            console.log('[Socket] Triggered test-overlay sequence');
        }
    };

    const dismissSuggestion = () => setSuggestion(null);

    return (
        <SocketContext.Provider value={{
            connected,
            moodData,
            moodHistory,
            alert,
            suggestion,
            confirmPrediction,
            dismissSuggestion,
            settings,
            updateSettings,
            fetchHistory,
            triggerTestSequence,
            user,
            isLoadingAuth
        }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => {
    const context = useContext(SocketContext);
    if (!context) throw new Error("useSocket must be used within a SocketProvider");
    return context;
};
