import { createClient } from '@libsql/client';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config();

// Ensure data directory exists for local file fallback
const dataDir = path.resolve(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const dbUrl = process.env.DATABASE_URL || `file:${path.join(dataDir, 'moodmint.db')}`;
const authToken = process.env.DATABASE_AUTH_TOKEN;

console.log(`[Database] Connecting to ${dbUrl.startsWith('file:') ? 'local file' : 'cloud URL'}...`);

export const db = createClient({
    url: dbUrl,
    authToken: authToken,
});

// Initialize Schema
// Initialize Schema
export const initSchema = async (): Promise<boolean> => {
    try {
        await db.execute(`
            CREATE TABLE IF NOT EXISTS mood_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp INTEGER NOT NULL,
                score REAL NOT NULL,
                trend TEXT NOT NULL,
                dominant_emote TEXT,
                chaos_trigger INTEGER DEFAULT 0
            )
        `);

        await db.execute(`
            CREATE TABLE IF NOT EXISTS events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp INTEGER NOT NULL,
                type TEXT NOT NULL,
                description TEXT,
                metadata TEXT
            )
        `);

        await db.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                twitch_id TEXT UNIQUE NOT NULL,
                username TEXT NOT NULL,
                email TEXT,  -- Added for Payment Matching
                access_token TEXT, -- [MIGRATE] Moved from file to DB for persistence
                refresh_token TEXT,
                is_premium INTEGER DEFAULT 0,
                created_at INTEGER,
                plan_tier TEXT DEFAULT 'FREE',
                subscription_status TEXT, -- 'trialing', 'active', 'past_due'
                expiry_date TEXT -- ISO String
            )
        `);

        // [MIGRATION] Lazy Schema Update for existing Cloud DBs
        try {
            await db.execute("ALTER TABLE users ADD COLUMN access_token TEXT");
            console.log('[Database] Migrated schema: Added access_token column');
        } catch (e) { /* Column likely exists, ignore */ }

        try {
            await db.execute("ALTER TABLE users ADD COLUMN refresh_token TEXT");
            console.log('[Database] Migrated schema: Added refresh_token column');
        } catch (e) { /* Column likely exists, ignore */ }


        await db.execute(`
            CREATE TABLE IF NOT EXISTS donations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp INTEGER NOT NULL,
                user TEXT NOT NULL,
                amount REAL NOT NULL,
                currency TEXT NOT NULL, 
                message TEXT
            )
        `);

        await db.execute(`
            CREATE TABLE IF NOT EXISTS waiting_list (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                timestamp INTEGER NOT NULL,
                status TEXT DEFAULT 'pending'
            )
        `);

        console.log('[Database] Schema initialized successfully.');
        return true;
    } catch (e) {
        console.error('[Database] CRITICAL: Schema init failed:', e);
        return false;
    }
};

// Immediate init (Note: Top-level await needs ES modules or appropriate config, usually safer to call this or let it float)
// Exported for explicit initialization

export const database = {
    insertMood: async (mood: { score: number, trend: string, dominant_emote: string, chaos_trigger: boolean }) => {
        await db.execute({
            sql: `INSERT INTO mood_history (timestamp, score, trend, dominant_emote, chaos_trigger)
                  VALUES (?, ?, ?, ?, ?)`,
            args: [Date.now(), mood.score, mood.trend, mood.dominant_emote, mood.chaos_trigger ? 1 : 0]
        });
    },

    insertDonation: async (donation: { user: string, amount: number, currency: string, message?: string }) => {
        try {
            await db.execute({
                sql: `INSERT INTO donations (timestamp, user, amount, currency, message)
                      VALUES (?, ?, ?, ?, ?)`,
                args: [Date.now(), donation.user, donation.amount, donation.currency, donation.message || '']
            });
            console.log(`[Database] Donation logged: ${donation.user} - ${donation.amount} ${donation.currency}`);
        } catch (e) {
            console.error('[Database] Failed to log donation:', e);
        }
    },

    getRecentDonations: async (limit: number = 20) => {
        const result = await db.execute({
            sql: `SELECT * FROM donations ORDER BY timestamp DESC LIMIT ?`,
            args: [limit]
        });
        return result.rows.map((row: any) => ({
            time: new Date(row.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            user: row.user,
            amount: row.amount,
            message: row.message,
            currency: row.currency
        }));
    },

    logEvent: async (type: string, description: string, metadata: object = {}) => {
        await db.execute({
            sql: `INSERT INTO events (timestamp, type, description, metadata)
                  VALUES (?, ?, ?, ?)`,
            args: [Date.now(), type, description, JSON.stringify(metadata)]
        });
    },

    getRecentMoods: async (limit: number = 600) => {
        const result = await db.execute({
            sql: `SELECT * FROM mood_history ORDER BY timestamp DESC LIMIT ?`,
            args: [limit]
        });
        return result.rows.reverse(); // LibSQL returns rows array
    },

    getMoodHistoryAggregated: async (durationMinutes: number) => {
        const startTime = Date.now() - (durationMinutes * 60 * 1000);
        const result = await db.execute({
            sql: `SELECT 
                    MIN(timestamp) as timestamp, 
                    AVG(score) as score,
                    'stable' as trend, 
                    MAX(dominant_emote) as dominant_emote, 
                    MAX(chaos_trigger) as chaos_trigger 
                FROM mood_history 
                WHERE timestamp > ?
                GROUP BY CAST(timestamp / 60000 AS INTEGER)
                ORDER BY timestamp DESC
                LIMIT 60`,
            args: [startTime]
        });
        return result.rows.reverse();
    },

    getRecentEvents: async (limit: number = 20) => {
        const result = await db.execute({
            sql: `SELECT * FROM events ORDER BY timestamp DESC LIMIT ?`,
            args: [limit]
        });
        return result.rows.map((row: any) => ({
            ...row,
            metadata: row.metadata ? JSON.parse(row.metadata) : {}
        }));
    },

    upsertUser: async (twitchId: string, username: string, email?: string) => {
        await db.execute({
            sql: `INSERT INTO users (twitch_id, username, email, is_premium, plan_tier, created_at)
                  VALUES (?, ?, ?, 0, 'FREE', ?)
                  ON CONFLICT(twitch_id) DO UPDATE SET 
                    username=excluded.username,
                    email=COALESCE(excluded.email, users.email)`, // Only update email if provided
            args: [twitchId, username, email || null, Date.now()]
        });
    },

    updateUserSubscription: async (email: string, status: string, expiryDate: string, isPremium: boolean) => {
        try {
            const result = await db.execute({
                sql: `UPDATE users SET subscription_status = ?, expiry_date = ?, is_premium = ?, plan_tier = ? WHERE email = ?`,
                args: [status, expiryDate, isPremium ? 1 : 0, isPremium ? 'PRO' : 'FREE', email]
            });
            console.log(`[Database] Subscription Updated for ${email}. Changes: ${result.rowsAffected}`);
        } catch (e) {
            console.error('[Database] Subscription Update Fail:', e);
        }
    },

    getUser: async (twitchId: string) => {
        const result = await db.execute({
            sql: `SELECT * FROM users WHERE twitch_id = ?`,
            args: [twitchId]
        });
        return result.rows[0];
    },

    upgradeUser: async (twitchId: string, plan: string) => {
        try {
            const result = await db.execute({
                sql: `UPDATE users SET is_premium = 1, plan_tier = ? WHERE twitch_id = ?`,
                args: [plan, twitchId]
            });
            console.log(`[Database] Upgraded user ${twitchId} to ${plan}. Changes: ${result.rowsAffected}`);
        } catch (err) {
            console.error('[Database] Upgrade failed:', err);
        }
    },

    // [TOKEN STORAGE] New methods for persistence
    storeToken: async (twitchId: string, accessToken: string, refreshToken?: string) => {
        try {
            await db.execute({
                sql: `UPDATE users SET access_token = ?, refresh_token = ? WHERE twitch_id = ?`,
                args: [accessToken, refreshToken || null, twitchId]
            });
            console.log(`[Database] Token stored persistently for user ${twitchId}`);
        } catch (e) {
            console.error('[Database] Failed to store token:', e);
        }
    },

    getLatestBroadcasterToken: async () => {
        // [HEURISTIC] Get the most recently created/updated user who has a token
        // Since we upsert on login, created_at is good enough proxy for now if we assume single-tenant
        // Better: We should add updated_at, but let's use the one with a token.
        try {
            const result = await db.execute(`
                SELECT access_token FROM users 
                WHERE access_token IS NOT NULL 
                ORDER BY id DESC LIMIT 1
            `);
            if (result.rows.length > 0) {
                return result.rows[0].access_token as string;
            }
            return null;
        } catch (e) {
            console.error('[Database] Failed to fetch broadcast token:', e);
            return null;
        }
    },

    // [WAITLIST] Internal storage for leads
    addWaitlistUser: async (email: string) => {
        try {
            await db.execute({
                sql: `INSERT INTO waiting_list (email, timestamp) VALUES (?, ?)`,
                args: [email, Date.now()]
            });
            console.log(`[Database] Waitlist entry added: ${email}`);

            // Get position
            const count = await db.execute("SELECT COUNT(*) as count FROM waiting_list");
            return Number(count.rows[0].count);
        } catch (e) {
            console.error('[Database] Waitlist error:', e);
            throw e;
        }
    }
};

