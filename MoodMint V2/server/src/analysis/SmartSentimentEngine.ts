import fs from 'fs';
import path from 'path';

interface Lexicon {
    [term: string]: number;
}

export class SmartSentimentEngine {
    private lexicon: Lexicon = {};
    private currentScore: number = 50; // Start neutral (0-100)
    private alpha = 0.3; // EMA weight
    private unknownTerms: { [term: string]: number } = {};

    // [NEW] Unknown Word Spy Cache
    private unknownWordsSpy: Map<string, number> = new Map();

    private logPath = path.resolve(__dirname, '../../data/unknown_terms.log');

    // Rolling frequency for dominant emote
    // Analytics
    private recentEmotes: { [term: string]: number } = {};
    private messageCountWindow: number[] = []; // Timestamps of recent messages
    private windowSize = 0;

    // Context Detection
    private bossKeywords = ['rip', 'fail', 'throwing', 'dead', 'restart', 'nooo', 'gg'];
    private hypeKeywords = ['pog', 'ez', 'clap', 'win', 'pb', 'clutch', 'god'];
    private blockedWords: Set<string> = new Set();

    // --- NEW LOGIC: BUFFER SYSTEM ---
    private messageBuffer: string[] = [];

    constructor() {
        this.loadLexicon();
        this.startTimers();
    }

    private startTimers() {
        // [NEW] Dynamic Config (Hot Reload) - Every 10 mins
        setInterval(() => {
            console.log('[SmartSentiment] Hot-Reloading Lexicon...');
            this.loadLexicon();
        }, 10 * 60 * 1000);

        // [NEW] Unknown Word Spy Report - Every 1 hour (Set to 1 min for DEV testing if needed)
        setInterval(() => {
            this.logSpyReport();
        }, 60 * 60 * 1000);
    }

    public setBlockedWords(words: string[]) {
        this.blockedWords = new Set(words.map(w => w.toLowerCase().trim()));
        console.log(`[Sentiment] Updated blocked words: ${this.blockedWords.size} terms.`);
    }

    private loadLexicon() {
        try {
            const lexiconPath = path.resolve(__dirname, '../../data/twitch_lexicon.json');
            const data = fs.readFileSync(lexiconPath, 'utf8');
            this.lexicon = JSON.parse(data);
            console.log(`[Sentiment] Loaded ${Object.keys(this.lexicon).length} terms.`);
        } catch (err) {
            console.error('[Sentiment] Failed to load lexicon:', err);
        }
    }

    private logSpyReport() {
        if (this.unknownWordsSpy.size === 0) return;

        const sorted = [...this.unknownWordsSpy.entries()].sort((a, b) => b[1] - a[1]);
        const top5 = sorted.slice(0, 5);

        console.log("🕵️‍♂️ [UNKNOWN WORDS REPORT] Top 5 missed words:");
        top5.forEach(([word, count]) => {
            console.log(`   - "${word}": ${count} times`);
        });

        // Clear cache so we don't run out of memory
        this.unknownWordsSpy.clear();
    }

    public processMessage(message: string) {
        // Just push to buffer. The real magic happens on 'calculateTick'
        // Safety Check: Ignore message if it contains blocked words
        const lowerMessage = message.toLowerCase();
        for (const blocked of this.blockedWords) {
            if (lowerMessage.includes(blocked)) return null;
        }

        this.messageBuffer.push(message);

        // For "Impact" visualization (return score immediately just for that one msg)
        return this.analyzeSingleMessage(message);
    }

    private analyzeSingleMessage(message: string): number {
        let score = 0;
        const tokens = message.split(/\s+/);
        let scoredTokens = 0;

        tokens.forEach(token => {
            // [POLISH] Relaxed cleaning to keep emojis or some punctuation? For now sticking to regex
            const cleanToken = token.replace(/[^a-zA-Z0-9_-]/g, '');
            if (!cleanToken) return;
            const term = cleanToken.toLowerCase();

            let termScore = this.lexicon[cleanToken] || this.lexicon[term] || 0;

            if (termScore !== 0) {
                score += termScore;
                scoredTokens++;
            } else {
                // [NEW] SPY LOGIC: It's an unknown word.
                // Ignore short words (the, is, and, lol -> lol might be 3 chars, maybe > 2?)
                // User requirement: > 3 chars
                if (term.length > 3) {
                    const currentCount = this.unknownWordsSpy.get(term) || 0;
                    this.unknownWordsSpy.set(term, currentCount + 1);
                }
            }
        });

        // Intensity Boosts
        if (message === message.toUpperCase() && message.length > 4) score *= 1.5; // CAPS
        if (/(.)\1{2,}/.test(message)) score *= 1.2; // Rrrrrepeats

        // Normalize to 0-100 range for a single message
        if (scoredTokens > 0) {
            const avg = score / scoredTokens;
            return (avg * 10) + 50;
        }
        return 50; // Neutral
    }

    // AGC (Adaptive Gain Control) State
    private volumeHistory: number[] = [];
    private currentBaseline: number = 5; // Default low baseline
    private lowActivityStreak: number = 0; // Track "Dead Air" duration

    private updateBaseline(currentVolume: number) {
        this.volumeHistory.push(currentVolume);
        if (this.volumeHistory.length > 300) this.volumeHistory.shift(); // Keep last ~5 mins

        // DECAY PROTOCOL (Raid Hangover Cure)
        // If chat volume drops below 10% of the learned baseline...
        if (currentVolume < this.currentBaseline * 0.1) {
            this.lowActivityStreak++;
        } else {
            this.lowActivityStreak = 0;
        }

        // If dead for > 30s, force rapid decay
        if (this.lowActivityStreak > 30) {
            // Drop baseline by 10% per tick
            this.currentBaseline = Math.max(5, this.currentBaseline * 0.9);

            // CRITICAL: Also decay history so p90 doesn't "snap back" high when streak ends
            for (let i = 0; i < this.volumeHistory.length; i++) {
                this.volumeHistory[i] = this.volumeHistory[i] * 0.9;
            }
            return; // Skip standard p90 calc
        }

        if (this.volumeHistory.length < 10) return;

        // Standard AGC: Find "Peak" volume (90th percentile)
        const sorted = [...this.volumeHistory].sort((a, b) => a - b);
        const p90 = sorted[Math.floor(sorted.length * 0.9)] || 5;

        // Smoothly follow p90
        this.currentBaseline = Math.max(5, p90);
    }

    public calculateTick() {
        const volume = this.messageBuffer.length;
        const messages = [...this.messageBuffer];
        this.messageBuffer = []; // Clear buffer

        // 1. UPDATE BASELINE (Learn the Room)
        this.updateBaseline(volume);

        // 2. SCORING (Batch Analysis)
        let batchTarget = 50;

        if (volume > 0) {
            let sumScores = 0;
            messages.forEach(msg => {
                let msgScore = 0;
                let tokens = msg.split(/\s+/);
                let hit = 0;
                tokens.forEach(t => {
                    const clean = t.replace(/[^a-zA-Z0-9_-]/g, '');
                    const val = this.lexicon[clean] || this.lexicon[clean.toLowerCase()] || 0;
                    if (val !== 0) { msgScore += val; hit++; }

                    // Analytics: Track Emotes
                    if (val !== 0) this.recentEmotes[clean] = (this.recentEmotes[clean] || 0) + 1;
                });

                let finalMsgScore = hit > 0 ? (msgScore / hit) : 0;

                // Intensity
                if (msg === msg.toUpperCase() && msg.length > 4) finalMsgScore *= 1.5;
                if (/(.)\1{2,}/.test(msg)) finalMsgScore *= 1.2;

                sumScores += finalMsgScore;
            });

            const rawAvg = sumScores / volume;
            batchTarget = (rawAvg * 10) + 50;
        }

        // 3. SMOOTHING & GRAVITY (EGALITARIAN LOGIC)
        const NEUTRAL = 50;
        const GRAVITY = 0.25;

        let nextScore = this.currentScore;

        if (volume === 0) {
            // SILENCE PROTOCOL
            // Gravity pulls towards 50
            if (this.currentScore > NEUTRAL) nextScore -= GRAVITY;
            else if (this.currentScore < NEUTRAL) nextScore += GRAVITY;

            if (Math.abs(nextScore - NEUTRAL) < GRAVITY) nextScore = NEUTRAL;
        } else {
            // ACTIVE PROTOCOL via AGC
            // Intensity = How busy is chat compared to THEIR normal?
            // If they usually get 10 msgs, and get 15 -> Intensity 1.5 (High)
            // If they usually get 1000 msgs, and get 15 -> Intensity 0.015 (Low)

            const intensity = Math.min(2.0, volume / this.currentBaseline);

            // Use 'intensity' to determine how much we trust this new batch
            // High intensity = Fast adaption (High Alpha)
            // Low intensity = Slow adaption (Low Alpha)
            const dynamicAlpha = Math.max(0.05, Math.min(0.8, intensity * 0.5));

            nextScore = (batchTarget * dynamicAlpha) + (this.currentScore * (1 - dynamicAlpha));
        }

        // Clamp
        nextScore = Math.max(0, Math.min(100, nextScore));

        // 4. SHATTER CHECK
        const velocity = Math.abs(nextScore - this.currentScore);
        this.currentScore = nextScore;

        // Message Rate Tracking for Velocity Stat
        this.messageCountWindow.push(Date.now());
        const now = Date.now();
        this.messageCountWindow = this.messageCountWindow.filter(t => now - t < 10000);

        // Window Reset
        this.windowSize++;
        if (this.windowSize > 100) {
            this.recentEmotes = {};
            this.windowSize = 0;
        }

        return {
            velocity // Return velocity for the main loop to use
        };
    }

    public getMood() {
        // Determine dominant emote
        let dominant = 'None';
        let max = 0;
        for (const [term, count] of Object.entries(this.recentEmotes)) {
            if (count > max) {
                max = count;
                dominant = term;
            }
        }

        // Velocity (msgs/sec over last 10s)
        const velocity = this.messageCountWindow.length / 10;

        // Triggers
        const isToxic = this.currentScore < 30; // Negative
        const isHype = this.currentScore > 70; // Positive

        // Context Checks
        const isBossStruggle = isToxic && velocity > 2;
        const isClutchMoment = isHype && velocity > 2;

        return {
            score: this.currentScore,
            dominant_emote: dominant,
            chaos_trigger: this.currentScore < 20,
            is_boss_struggle: isBossStruggle,
            is_clutch_moment: isClutchMoment,
            velocity: velocity
        };
    }
}
