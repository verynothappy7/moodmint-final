import tmi from 'tmi.js';
import { SmartSentimentEngine } from '../analysis/SmartSentimentEngine';
import { database } from '../db/database';

export class TwitchService {
    private client: tmi.Client;
    private engine: SmartSentimentEngine;
    private accessToken: string | null = null;
    private broadcasterId: string = 'mock_broadcaster_id';

    constructor(engine: SmartSentimentEngine) {
        this.engine = engine;
        // TMI Client (Chat) - Initialized but not connected until we know the channel
        this.client = new tmi.Client({
            channels: []
        });

        this.client.on('message', (channel, tags, message, self) => {
            this.engine.processMessage(message);
        });

        // --- NEW: DONATION LISTENER ---
        this.client.on('cheer', (channel, userstate, message) => {
            const bits = Number(userstate.bits) || 0;
            const user = userstate['display-name'] || 'Anonymous';
            database.insertDonation({
                user,
                amount: bits,
                currency: 'BITS',
                message
            });
        });

        this.client.on('subscription', (channel, username, method, message, userstate) => {
            database.insertDonation({
                user: username,
                amount: 1,
                currency: 'SUB',
                message
            });
        });

        this.client.on('resub', (channel, username, months, message, userstate, methods) => {
            database.insertDonation({
                user: username,
                amount: 1,
                currency: `RESUB (${months}m)`,
                message
            });
        });

        this.client.on('subgift', (channel, username, streakMonths, recipient, methods, userstate) => {
            database.insertDonation({
                user: username, // Gifter
                amount: 1,
                currency: 'GIFT_SUB',
                message: `Gifted to ${recipient}`
            });
        });
    }

    public async setToken(token: string) {
        this.accessToken = token;
        console.log('[Twitch] Token updated. Fetching Identity...');

        try {
            const response = await fetch('https://api.twitch.tv/helix/users', {
                headers: {
                    'Authorization': `Bearer ${this.accessToken}`,
                    'Client-Id': process.env.TWITCH_CLIENT_ID || 'mock_client_id',
                }
            });
            const data = await response.json();

            if (response.ok && data.data && data.data.length > 0) {
                const user = data.data[0];
                this.broadcasterId = user.id;
                const username = user.login;

                console.log(`[Twitch] Identity Verified: ${user.display_name} (${this.broadcasterId})`);

                // Re-connect to the correct channel
                if (this.client.readyState() === 'OPEN') {
                    await this.client.disconnect();
                }

                this.client = new tmi.Client({ channels: [username] });
                this.client.on('message', (channel, tags, message, self) => {
                    this.engine.processMessage(message);
                });

                await this.client.connect();
                console.log(`[Twitch] Connected to channel: ${username}`);
            }
        } catch (e) {
            console.error('[Twitch] Failed to fetch identity:', e);
        }
    }

    public connect() {
        this.client.connect().catch(console.error);
        console.log('[Twitch] Connecting to chat...');
    }

    public async createPrediction(title: string, outcomes: string[], duration: number = 30) {
        if (!this.accessToken) {
            console.error('[Twitch] Cannot create prediction: No Access Token');
            return;
        }

        console.log(`[Twitch] Creating Prediction: "${title}" (${duration}s)`);

        try {
            const response = await fetch('https://api.twitch.tv/helix/predictions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.accessToken}`,
                    'Client-Id': process.env.TWITCH_CLIENT_ID || 'mock_client_id',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    broadcaster_id: this.broadcasterId,
                    title: title,
                    outcomes: outcomes.map(o => ({ title: o })),
                    prediction_window: duration
                })
            });

            const data = await response.json();
            if (response.ok) {
                console.log('[Twitch] Prediction Created:', data);
                return data;
            } else {
                console.error('[Twitch] API Error:', data);
            }
        } catch (err) {
            console.error('[Twitch] Network Error:', err);
        }
    }
}
