"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import Ajv from 'ajv';
import { MoodUpdate, InterventionAlert, PredictionSuggestion } from '@shared/socket-events';
import schema from '@shared/socket-events.schema.json';

// Initialize Validator
const ajv = new Ajv();
const validateMoodUpdate = ajv.compile(schema.definitions.MoodUpdate);
const validateIntervention = ajv.compile(schema.definitions.InterventionAlert);

export interface MoodData {
    score: number;
    trend: 'rising' | 'falling' | 'stable';
    dominant_emote: string;
    chaos_trigger: boolean;
}

interface SocketContextType {
    connected: boolean;
    moodData: MoodData;
    moodHistory: { time: string; score: number }[];
    alert: any | null;
    suggestion: any | null;
    confirmPrediction: () => void;
    dismissSuggestion: () => void;
    fetchHistory: (resolution: string) => void;
    user: { twitch_id: string, is_premium: boolean } | null;
    isLoadingAuth: boolean;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider = ({ children }: { children: ReactNode }) => {

    // --- State Management ---
    const [socket, setSocket] = useState<Socket | null>(null);
    const [connected, setConnected] = useState(false);

    // Data State
    const [moodData, setMoodData] = useState<MoodData>({
        score: 50,
        trend: 'stable',
        dominant_emote: '-',
        chaos_trigger: false
    });

    const [moodHistory, setMoodHistory] = useState<{ time: string; score: number }[]>([]);
    const [alert, setAlert] = useState<any | null>(null);
    const [suggestion, setSuggestion] = useState<any | null>(null);

    // Auth State (Mocked for now, but ready for Clerk/Auth0)
    const [user, setUser] = useState<{ twitch_id: string, is_premium: boolean } | null>(null);
    const [isLoadingAuth, setIsLoadingAuth] = useState(true);

    const getTimeString = () => {
        const d = new Date();
        return `${d.getHours()}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`;
    };

    // --- Authentication (Initial Mock) ---
    useEffect(() => {
        // In a real scenario, this would check session/cookie
        setUser({ twitch_id: 'nextjs_user', is_premium: true });
        setIsLoadingAuth(false);
    }, []);


    // --- Socket Connection Logic ---
    useEffect(() => {
        const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3002';
        console.log(`[MoodMint] Connecting to Brain at: ${socketUrl}`);

        const newSocket = io(socketUrl, {
            transports: ['websocket'], // Force WebSocket for better performance
            reconnectionAttempts: 5,
        });

        // 1. Connection Handlers
        newSocket.on('connect', () => {
            console.log('[MoodMint] Connected to Brain');
            setConnected(true);
        });

        newSocket.on('disconnect', () => {
            console.log('[MoodMint] Disconnected from Brain');
            setConnected(false);
        });

        newSocket.on('connect_error', (err) => {
            console.error('[MoodMint] Connection Error:', err.message);
            setConnected(false);
        });

        // 2. Data Handlers
        newSocket.on('mood_update', (payload: any) => {
            // Validate incoming data against shared schema
            const valid = validateMoodUpdate(payload);
            if (!valid) {
                console.warn('[MoodMint] Invalid mood_update received:', validateMoodUpdate.errors);
                return;
            }

            const event = payload as unknown as MoodUpdate;
            const newData = event.data;

            setMoodData(newData);

            // Update History
            setMoodHistory(prev => {
                const newEntry = { time: getTimeString(), score: newData.score };
                // Keep last 20 points
                const newHist = [...prev, newEntry];
                if (newHist.length > 20) return newHist.slice(-20);
                return newHist;
            });
        });

        newSocket.on('intervention_alert', (payload: any) => {
            const valid = validateIntervention(payload);
            if (!valid) return;

            const event = payload as unknown as InterventionAlert;
            setAlert(event.data);

            // Auto-dismiss alert after 5 seconds
            setTimeout(() => setAlert(null), 5000);
        });

        newSocket.on('prediction_suggestion', (payload: any) => {
            console.log('[MoodMint] Prediction Suggested:', payload);
            const event = payload as PredictionSuggestion;
            setSuggestion(event.data);
        });

        setSocket(newSocket);

        // Cleanup
        return () => {
            newSocket.disconnect();
        };

    }, []);


    // --- Actions ---

    const confirmPrediction = () => {
        if (socket && suggestion) {
            socket.emit('confirm_prediction', suggestion);
            setSuggestion(null);
        }
    };

    const dismissSuggestion = () => setSuggestion(null);

    const fetchHistory = (resolution: string) => {
        console.log('Fetch history:', resolution);
        // Future: emit 'get_history' event
    };


    return (
        <SocketContext.Provider value={{
            connected,
            moodData,
            moodHistory,
            alert,
            suggestion,
            confirmPrediction,
            dismissSuggestion,
            fetchHistory,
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
