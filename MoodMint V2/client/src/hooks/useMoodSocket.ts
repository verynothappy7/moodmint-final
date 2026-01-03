import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import Ajv from 'ajv';
import { MoodUpdate, InterventionAlert, ServerToClientEvents, PredictionSuggestion } from '@shared/socket-events';
import schema from '@shared/socket-events.schema.json';

const ajv = new Ajv();
const validateMoodUpdate = ajv.compile(schema.definitions.MoodUpdate);
const validateIntervention = ajv.compile(schema.definitions.InterventionAlert);

type SocketState = {
    isConnected: boolean;
    moodData: MoodUpdate['data'] | null;
    alert: InterventionAlert['data'] | null;
    suggestion: PredictionSuggestion['data'] | null;
    lastEventTime: number;
};

export const useMoodSocket = () => {
    const [state, setState] = useState<SocketState>({
        isConnected: false,
        moodData: null,
        alert: null,
        suggestion: null,
        lastEventTime: 0,
    });

    useEffect(() => {
        const useMock = import.meta.env.VITE_USE_MOCK === 'true';

        if (useMock) {
            console.log('[MoodMint] Using MOCK mode');
            setState(s => ({ ...s, isConnected: true }));

            let tick = 0;
            const interval = setInterval(() => {
                tick++;
                // Sine wave between 10 and 100
                const rawScore = 55 + 45 * Math.sin(tick * 0.1);
                const score = Math.max(0, Math.min(100, rawScore));

                // Determine trend
                const prevScore = 55 + 45 * Math.sin((tick - 1) * 0.1);
                const trend = score > prevScore ? 'rising' : score < prevScore ? 'falling' : 'stable';

                // Chaos trigger if score is very low (simulating toxicity/panic)
                const chaos_trigger = score < 20;

                const update: MoodUpdate['data'] = {
                    score,
                    trend,
                    dominant_emote: chaos_trigger ? 'monkaW' : score > 80 ? 'PogChamp' : 'LUL',
                    chaos_trigger
                };

                setState(s => ({ ...s, moodData: update, lastEventTime: Date.now() }));

                // Random check for intervention
                if (chaos_trigger && Math.random() > 0.8) {
                    setState(s => ({ ...s, alert: { suggestion: "Chat dying – deploy poll/sub-only!" } }));
                    setTimeout(() => setState(s => ({ ...s, alert: null })), 3000);
                }

            }, 1000); // Update every second

            return () => clearInterval(interval);
        }

        // Real Socket Logic
        // @ts-ignore
        const socket: any = io(import.meta.env.VITE_SERVER_URL || 'http://localhost:3002');


        socket.on('connect', () => {
            console.log('[MoodMint] Connected to server');
            setState(s => ({ ...s, isConnected: true }));
        });

        socket.on('disconnect', () => {
            console.log('[MoodMint] Disconnected');
            setState(s => ({ ...s, isConnected: false }));
        });

        socket.on('mood_update', (payload: any) => {
            // Since the payload comes wrapped as { event: "mood_update", data: ... } or just the data depending on emission
            // The shared type assumes the full wrapped object, but usually socket.io emits just the args.
            // Adjusting expectation: server emits (payload). verify payload structure.

            // Actually, let's assume the server emits the object matching the interface:
            // socket.emit('mood', { event: 'mood_update', data: {...} })

            // Validating
            const valid = validateMoodUpdate(payload);
            if (!valid) {
                console.error('[MoodMint] Validation failed', validateMoodUpdate.errors);
                return;
            }

            const event = payload as MoodUpdate;
            setState(s => ({ ...s, moodData: event.data, lastEventTime: Date.now() }));
        });

        socket.on('intervention_alert', (payload: any) => {
            const valid = validateIntervention(payload);
            if (!valid) return;
            const event = payload as InterventionAlert;
            setState(s => ({ ...s, alert: event.data }));

            // Auto clear alert after 5s
            setTimeout(() => setState(s => ({ ...s, alert: null })), 5000);
        });

        socket.on('prediction_suggestion', (payload: any) => {
            console.log('[MoodMint] Prediction Suggested:', payload);
            const event = payload as PredictionSuggestion;
            setState(s => ({ ...s, suggestion: event.data }));
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    const [chatMessages, setChatMessages] = useState<{ user: string, message: string, impact?: number }[]>([]);

    useEffect(() => {
        // @ts-ignore
        const socket: Socket = io(import.meta.env.VITE_SERVER_URL || 'http://localhost:3002');

        socket.on('chat_message', (msg: { user: string, message: string, impact?: number }) => {
            setChatMessages(prev => [...prev.slice(-20), msg]); // Keep last 20
        });

        return () => { socket.off('chat_message'); };
    }, []);

    return {
        ...state,
        chatMessages,
        confirmPrediction: () => {
            // @ts-ignore
            const socket: Socket = io(import.meta.env.VITE_SERVER_URL || 'http://localhost:3002');
            if (state.suggestion) {
                socket.emit('confirm_prediction', state.suggestion);
                setState(s => ({ ...s, suggestion: null })); // Clear after sending
            }
        },
        dismissSuggestion: () => setState(s => ({ ...s, suggestion: null }))
    };
};
