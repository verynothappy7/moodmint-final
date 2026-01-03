import express from 'express';
import Stripe from 'stripe';
import { database } from '../db/database';

// Initialize Stripe without hardcoded API version to use latest installed
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
    apiVersion: '2023-10-16' as any, // TypeScript checks against specific installed version literals
    typescript: true
});

// Helper type for the DB wrapper if needed, or just use 'any' for now since we moved to object literal
type DB = typeof database;

export const createStripeWebhook = (db: DB) => {
    const router = express.Router();

    router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
        const signature = req.headers['stripe-signature'];

        let event: Stripe.Event;

        try {
            event = stripe.webhooks.constructEvent(
                req.body,
                signature as string,
                process.env.STRIPE_WEBHOOK_SECRET || 'whsec_placeholder'
            );
        } catch (err: any) {
            console.error(`[Stripe] Webhook Error: ${err.message}`);
            return res.status(400).send(`Webhook Error: ${err.message}`);
        }

        // Handle the event
        if (event.type === 'checkout.session.completed') {
            const session = event.data.object as Stripe.Checkout.Session;

            // We need to know WHICH user this is.
            // Ideally, when creating the checkout session, we put the twitch_id in 'client_reference_id'
            // or metadata.
            const twitchId = session.client_reference_id || session.metadata?.twitch_id;

            if (twitchId) {
                console.log(`[Stripe] Payment success for Twitch ID: ${twitchId}`);

                // Update User in DB
                try {
                    // We need a method in Database to upgrade user.
                    // For now, let's assume upsertUser handles it?
                    // Or we add specific upgradeUser method.
                    // Let's use upsertUser and merge.

                    // Actually, we should probably read the user first or just update specific fields.
                    // Database.ts only has upsertUser which takes a full object.
                    // We might need to extend Database.ts.

                    // For MVP:
                    // db.run('UPDATE users SET is_premium = 1, plan_tier = ? WHERE twitch_id = ?', ['PRO', twitchId]);

                    // Since we don't have direct access to 'run' from here unless we expose it...
                    // Let's assume we add an 'upgradeUser' method to Database class next.

                    db.upgradeUser(twitchId, 'PRO');

                } catch (e) {
                    console.error('[Stripe] Failed to upgrade user in DB:', e);
                }
            } else {
                console.warn('[Stripe] No twitch_id in session metadata');
            }
        }

        res.json({ received: true });
    });

    return router;
};
