import { MoodUpdate, PredictionSuggestion } from '@shared/socket-events';

type MoodState = MoodUpdate['data'] & {
    is_boss_struggle?: boolean;
    is_clutch_moment?: boolean;
};

export class PredictionStrategist {
    private cooldowns: { [key: string]: number } = {};
    private globalLastTriggerTime = 0;
    private COOLDOWN_MS = 300000; // 5 minute global cooldown

    public evaluate(mood: MoodState, plan: string = 'FREE'): PredictionSuggestion | null {
        // [TIER GATE] "Strategist" features are strictly for TOP TIER ('GOLD'/'PARTNER')
        // Free/Silver users do NOT get unauthorized AI betting help.
        if (plan !== 'GOLD' && plan !== 'PARTNER') {
            return null;
        }

        const now = Date.now();

        // Global Cooldown Check
        if (now - this.globalLastTriggerTime < this.COOLDOWN_MS) {
            return null;
        }

        // Strategy 1: Doubt (Boss Struggle)
        if (mood.is_boss_struggle) { // Inherited from enhanced engine
            if (this.canTrigger('boss', now)) {
                this.updateTrigger('boss', now);
                return {
                    event: 'prediction_suggestion',
                    data: {
                        title: "Will the streamer beat this boss attempt?",
                        outcomes: ["YES (Believe)", "NO (Throw)"],
                        duration: 60,
                        type: 'doubt'
                    }
                };
            }
        }

        // Strategy 2: Hype (Clutch Moment)
        if (mood.is_clutch_moment || mood.score > 85) {
            if (this.canTrigger('hype', now)) {
                this.updateTrigger('hype', now);
                return {
                    event: 'prediction_suggestion',
                    data: {
                        title: "Will this run be a Personal Best?",
                        outcomes: ["YES (God Gamer)", "NO (Choke)"],
                        duration: 120,
                        type: 'hype'
                    }
                };
            }
        }

        // Strategy 3: Toxic Recovery
        if (mood.score < 20 && mood.trend === 'rising') {
            if (this.canTrigger('recovery', now)) {
                this.updateTrigger('recovery', now);
                return {
                    event: 'prediction_suggestion',
                    data: {
                        title: "Will chat mood recover to 50+ in 2 mins?",
                        outcomes: ["YES (PMA)", "NO (Toxic)"],
                        duration: 120,
                        type: 'doubt'
                    }
                };
            }
        }

        return null;
    }

    private canTrigger(key: string, now: number): boolean {
        // Double check per-strategy (optional, but good for variety)
        const last = this.cooldowns[key] || 0;
        return now - last > this.COOLDOWN_MS;
    }

    private updateTrigger(key: string, now: number) {
        this.globalLastTriggerTime = now;
        this.cooldowns[key] = now;
    }
}
