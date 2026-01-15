import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import path from 'path';

dotenv.config();

// const TOKEN_PATH = path.join(__dirname, 'tokens.json'); // REMOVED: Using Database for persistence

import { SmartSentimentEngine } from './analysis/SmartSentimentEngine';
import { TwitchService } from './services/TwitchService';
import { MoodUpdate, InterventionAlert } from '@shared/socket-events';
import { TwitchAuth } from './auth/TwitchAuth';

// Persistence Type
interface DbUser {
    id: number;
    twitch_id: string;
    username: string;
    is_premium: number; // SQLite stores booleans as 0/1
    plan_tier?: string;
    created_at: number;
}

const app = express();

// Security Middleware
// Middleware (Must be carefully ordered!)
// 1. Security Headers
app.use(helmet());

// 2. Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
app.use(limiter);

// 3. CORS
app.use(cors());

// Auth Routes (Imports)
import { createStripeWebhook } from './webhooks/stripe';
import { database, initSchema } from './db/database';

// [DODO WEBHOOK] Import the Dodo SDK
// @ts-ignore
import { Webhooks } from "@dodopayments/express";

// 4. Webhooks (RAW BODY REQUIRED)
// Mount this BEFORE body parsers!
app.use('/api/webhooks/stripe', createStripeWebhook(database));

// [DODO WEBHOOK] The "Doorbell" Route
app.post(
    "/api/webhooks/dodo",
    Webhooks({
        webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY || 'wh_local_test_123',
        onPayload: async (payload: any) => {
            console.log("[Dodo] Received Event:", payload.type);

            // [RICK FIX] Cast to any to bypass strict SDK types that miss properties like 'customer'
            const type = payload.type as string;
            const data = payload.data as any;

            // 1. HANDLE NEW TRIALS & SUBSCRIPTIONS
            if (type === "subscription.created" || type === "subscription.updated") {
                const email = data.customer.email;
                const status = data.status as string;
                const expiryDate = data.next_billing_date ? new Date(data.next_billing_date) : new Date();

                // Dodo status: 'trialing' means they are in the 7-day free window.
                // 'active' means they paid.
                // In both cases, we give premium access.
                const isPremium = (status === 'active' || status === 'trialing');

                console.log(`[Dodo] Updating User: ${email} -> Status: ${status} -> Premium: ${isPremium}`);

                // Update Database
                await database.updateUserSubscription(email, status, expiryDate.toISOString(), isPremium);
            }

            // [NEW] HANDLE CANCELLATION (The Breakup)
            if (type === "subscription.cancelled") {
                const email = data.customer.email;
                // Fix potential null date
                const nextBilling = data.next_billing_date ? new Date(data.next_billing_date) : new Date();
                console.log(`[Dodo] 💔 User ${email} cancelled.`);
                // Mark as cancelled, but keep expiryDate (they finish their month)
                await database.updateUserSubscription(email, 'cancelled', nextBilling.toISOString(), true);
            }

            // 2. HANDLE SUCCESSFUL PAYMENTS (Renewals)
            if (type === "payment.succeeded") {
                // Usually accompanies a subscription update, but good to have as backup
                console.log(`[Dodo] Payment Succeeded for ${data.customer.email}`);
            }

            // 3. HANDLE FAILURES
            if (type === "payment.failed") {
                console.log(`[Dodo] Payment Failed for ${data.customer.email}`);
                // Revoke access
                await database.updateUserSubscription(data.customer.email, 'past_due', new Date().toISOString(), false);
            }
        },
    })
);

// 5. Body Parsers (For all other JSON routes)
// IMPORTANT: This consumes the stream, so it must be AFTER webhooks
app.use(express.json());

app.get('/auth/twitch', (req, res) => {
    res.redirect(TwitchAuth.getAuthUrl());
});

app.get('/auth/twitch/callback', async (req, res) => {
    const { code } = req.query;
    if (code) {
        const token = await TwitchAuth.exchangeCode(code as string);
        if (token) {
            twitchService.setToken(token);
            twitchService.setToken(token);

            try {
                // [RICK PROTOCOL] Step 3: Fetch User & Persist Token
                const userRes = await fetch('https://api.twitch.tv/helix/users', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Client-Id': process.env.TWITCH_CLIENT_ID || ''
                    }
                });

                if (userRes.ok) {
                    const userData = await userRes.json();
                    if (userData.data && userData.data.length > 0) {
                        const user = userData.data[0];
                        console.log(`[Auth] User Identified: ${user.login} (${user.id})`);
                        console.log(`[Auth] Email Captured: ${user.email}`);

                        // ASYNC DB CALL - Save User + TOKEN for Persistence
                        await database.upsertUser(user.id, user.login, user.email);
                        await database.storeToken(user.id, token); // Store token in DB
                        console.log('[Auth] Token persisted to Database.');
                    }
                } else {
                    console.error('[Auth] Failed to fetch user details from Twitch.');
                }

            } catch (e) {
                console.error('[Auth] Failed to save token/user:', e);
            }

            // [RICK FIX] Stranded Astronaut: Redirect back to Client with Token
            const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
            res.redirect(`${clientUrl}/dashboard?token=${token}`);
        } else {
            res.status(500).send("Auth Failed");
        }
    } else {
        res.status(400).send("No Code");
    }
});

// [WAITLIST PROXY] Bypass CORS and API Key exposure
app.post('/api/waitlist', async (req, res) => {
    const { email } = req.body;
    const WAITLIST_KEY = '-hAIQKCYmCXS2';
    // Note: If an API Key is required, it should be process.env.WAITLIST_API_KEY
    // For now we try purely with the public endpoint structure
    const API_URL = `https://waitlister.me/api/v1/waitlist/${WAITLIST_KEY}/sign-up`;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                // 'X-Api-Key': process.env.WAITLISTER_API_KEY // If user provides one later
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();

        if (response.ok) {
            res.json(data);
        } else {
            console.error('[Waitlist] Upstream Error:', data);
            res.status(response.status).json({ error: data.error || 'Waitlist provider rejected request' });
        }
    } catch (error) {
        console.error('[Waitlist] Proxy Error:', error);
        res.status(500).json({ error: 'Internal Server Proxy Error' });
    }
});

// API Routes
app.get('/api/me', async (req, res) => {
    try {
        let token = null;

        // 1. Check Headers (Immediate Session)
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.substring(7);
        }

        // 2. Fallback to Database (Persistence/Amnesia Fix)
        if (!token) {
            token = await database.getLatestBroadcasterToken();
        }

        if (!token) {
            return res.status(401).json({ error: 'Not Connected (No Token Found)' });
        }

        const userRes = await fetch('https://api.twitch.tv/helix/users', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Client-Id': process.env.TWITCH_CLIENT_ID || ''
            }
        });

        if (!userRes.ok) return res.status(401).json({ error: 'Invalid Token' });

        const userData = await userRes.json();
        const twitchUser = userData.data[0];

        // Get SaaS State from DB (ASYNC)
        const dbUser = (await database.getUser(twitchUser.id)) as unknown as DbUser | undefined;

        res.json({
            twitch_id: twitchUser.id,
            display_name: twitchUser.display_name,
            profile_image_url: twitchUser.profile_image_url,
            is_premium: dbUser ? (dbUser.is_premium === 1) : false,
            plan_tier: dbUser?.plan_tier || 'FREE'
        });

    } catch (err) {
        console.error('[API] Failed to fetch /api/me:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.get('/api/moods/history', async (req, res) => {
    try {
        const resolution = req.query.resolution as string;

        if (resolution === '1h') {
            // ASYNC DB CALL
            const history = await database.getMoodHistoryAggregated(60);
            res.json(history);
        } else {
            // ASYNC DB CALL
            const history = await database.getRecentMoods(300);
            res.json(history);
        }
    } catch (err) {
        console.error('[API] Failed to fetch mood history:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.get('/api/donations', async (req, res) => {
    try {
        const donations = await database.getRecentDonations(50);
        res.json(donations);
    } catch (err) {
        console.error('[API] Failed to fetch donations:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        // [RICK'S FIX] Allow Netlify Body to talk to Railway Brain
        origin: [
            "http://localhost:5173",                  // Vite Local
            "http://localhost:3000",                  // Next.js Local
            "https://moodmint.netlify.app",           // New Production URL
            process.env.CLIENT_URL || "https://moodmint.netlify.app" // Dynamic Env Var
        ],
        methods: ["GET", "POST"],
        credentials: true
    }
});

io.on('connection', (socket) => {
    console.log('[Socket] Client connected:', socket.id);

    socket.on('update-settings', (settings: any) => {
        console.log('[Socket] Settings update received');
        if (settings.blockedWords) {
            // parsing comma-separated string to array
            const words = settings.blockedWords.split(',').map((w: string) => w.trim()).filter((w: string) => w.length > 0);
            sentimentEngine.setBlockedWords(words);
        }
    });

    socket.on('test-overlay', () => {
        console.log('[Socket] Test Overlay Triggered');
        // Sequence: Normal -> Hype (Green) -> Chaos (Red) -> Normal

        // 1. Hype (Green)
        io.emit('mood_update', { data: { score: 95, trend: 'rising', dominant_emote: 'POG', chaos_trigger: false } });

        // 2. Shatter Drop (Red) after 2s
        // 95 -> 5 implies Velocity 90 (> 30) AND Score 5 (< 15) -> SHATTER
        setTimeout(() => {
            io.emit('mood_update', { data: { score: 5, trend: 'falling', dominant_emote: 'NotLikeThis', chaos_trigger: true } });
        }, 2000);

        // 3. Back to Normal (Violet) after 6s (giving time for 4s shatter animation)
        setTimeout(() => {
            io.emit('mood_update', { data: { score: 50, trend: 'stable', dominant_emote: 'Kappa', chaos_trigger: false } });
        }, 6000);
    });

    // --- REPLAY SYSTEM SUPPORT ---
    socket.on('simulate_message', (data: { user: string, message: string }) => {
        // Feed directly into Sentiment Engine
        // No authentication check to speed up demo workflow (local dev only usually)
        if (data && data.message) {
            const impact = sentimentEngine.processMessage(data.message);
            // Broadcast for "Test Overlay" visual feedback
            io.emit('chat_message', { ...data, impact });
        }
    });

    socket.on('disconnect', () => {
        console.log('[Socket] Client disconnected:', socket.id);
    });
});

// Initialize Systems
import { PredictionStrategist } from './analysis/PredictionStrategist';

// Initialize Systems
const sentimentEngine = new SmartSentimentEngine();
const twitchService = new TwitchService(sentimentEngine);
const predictionStrategist = new PredictionStrategist();

// Start Twitch Listener
// [DB PERSISTENCE] Load Token from Database on Startup
// This fixes the 'Amnesia' bug where restart wipes the connection
(async () => {
    try {
        // Database init happens below, but we need schema first?
        // Actually initSchema is async. We should wait for db init before trying to get token.
        // Moving this logic INSIDE the initSchema().then(...) block below would be safer, 
        // but for now, let's rely on the fact that 'db' client is ready, even if schema isn't fully validated yet 
        // (LibSQL client creates connection immediately).
        // Best practice: Move this after initSchema.
    } catch (e) {
        console.error('[Auth] Startup Token Load Failed:', e);
    }
})();

// twitchService.connect(); // Moved to inside initSchema success block

// Tracking for trend
let previousScore = 50;

// Start Server ONLY after DB is ready
const PORT = process.env.PORT || 3002;

initSchema().then(async (success) => {
    if (!success) {
        console.error('[Server] Failed to initialize database schema. Exiting...');
        process.exit(1);
    }
    console.log('[Server] Database initialized. Starting Loops...');

    // [DB PERSISTENCE] Now that DB is ready, load the token
    const savedToken = await database.getLatestBroadcasterToken();
    if (savedToken) {
        console.log('[Auth] Restored session from Database.');
        twitchService.setToken(savedToken);
        twitchService.connect();
    } else {
        console.log('[Auth] No saved session found. Waiting for login...');
    }

    // Broadcast Loop (Every 2 seconds)
    setInterval(async () => {
        // [NEW] Process the buffer for this tick
        sentimentEngine.calculateTick();
        const mood = sentimentEngine.getMood();

        // Calculate Trend
        let trend: "rising" | "falling" | "stable" = "stable";
        if (mood.score > previousScore + 1) trend = "rising";
        else if (mood.score < previousScore - 1) trend = "falling";

        previousScore = mood.score;

        // Persistence: Save to DB (ASYNC - Fire and forget for loop, or await if critical)
        // We don't want to block the loop too much, but let's await to be safe against concurrency issues in cheap loops
        try {
            await database.insertMood({
                score: mood.score,
                trend,
                dominant_emote: mood.dominant_emote,
                chaos_trigger: mood.chaos_trigger
            });
        } catch (e) {
            console.error("[Loop] DB Write Fail:", e);
        }

        const update: MoodUpdate = {
            event: "mood_update",
            data: {
                score: mood.score,
                trend: trend,
                dominant_emote: mood.dominant_emote,
                chaos_trigger: mood.chaos_trigger
            }
        };

        io.emit(update.event, update);

        // Chaos Intervention
        if (mood.chaos_trigger) {
            if (Math.random() > 0.9) {
                const suggestions = [
                    "Start prediction poll!",
                    "Go sub-only mode!",
                    "Play calming music!",
                    "Hydrate break!"
                ];
                const suggestionText = suggestions[Math.floor(Math.random() * suggestions.length)];

                // ASYNC DB CALL
                database.logEvent('INTERVENTION', suggestionText, { score: mood.score });

                const alert: InterventionAlert = {
                    event: "intervention_alert",
                    data: {
                        suggestion: suggestionText
                    }
                };
                io.emit(alert.event, alert);
            }
        }

        // Prediction Strategy
        let userPlan = 'FREE';
        if (twitchService['broadcasterId']) {
            // ASYNC DB CALL
            // Note: getUser is async now. We need to await it. 
            // Sync setInterval can't easily wait. We are in an async arrow function passed to setInterval?
            // No, setInterval(async () => ...) works but order isn't guaranteed between ticks if one lags. 
            // For this prototype, it's fine.
            try {
                const user = (await database.getUser(twitchService['broadcasterId'])) as unknown as DbUser | undefined;
                if (user && user.plan_tier) {
                    userPlan = user.plan_tier;
                }
            } catch (e) {
                console.error("[Loop] User Fetch Fail:", e);
            }
        }

        const suggestion = predictionStrategist.evaluate({ ...mood, trend }, userPlan);
        if (suggestion) {
            console.log(`[Strategist] Triggered suggestion: ${suggestion.data.type}`);
            // ASYNC DB CALL
            database.logEvent('PREDICTION_SUGGESTION', suggestion.data.type, suggestion.data);

            // Notify Client (Overlay/Dashboard)
            io.emit(suggestion.event, suggestion);

            // AUTO-DEPLOY (The "Viral" Feature)
            // Only if we have a valid broadcaster ID (meaning we are authenticated)
            // And effectively, this checks if the user is premium via the earlier `userPlan` check in Strategist
            if (suggestion.data && twitchService['broadcasterId']) {
                await twitchService.createPrediction(
                    suggestion.data.title,
                    suggestion.data.outcomes,
                    suggestion.data.duration
                );
            }
        }

        if (process.env.DEBUG) {
            console.log(`[Mood] ${mood.score.toFixed(1)} | ${trend} | ${mood.dominant_emote}`);
        }

    }, 2000);

    httpServer.listen(PORT, () => {
        console.log(`[Server] Running on http://localhost:${PORT}`);
    });

}).catch(err => {
    console.error('[Server] Critical DB Init Failure:', err);
    process.exit(1);
});
