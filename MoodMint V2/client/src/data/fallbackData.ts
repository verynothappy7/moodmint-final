export interface SessionPoint {
    time: string;
    score: number;
    chaos?: boolean;
    hype?: boolean;
    donation?: {
        user: string;
        amount: number;
        currency: string;
    };
}

export interface KeyMoment {
    time: string;
    type: 'CHAOS' | 'HYPE' | 'DONATION';
    description: string;
    score: number;
}

export interface Chatter {
    rank: number;
    name: string;
    score: number;
    badge: string;
}

export interface Donation {
    time: string;
    user: string;
    amount: number;
    message: string;
}

// Generate consistent session data
const generateSessionData = () => {
    const data: SessionPoint[] = [];
    const moments: KeyMoment[] = [];
    const donationsList: Donation[] = [];

    for (let i = 0; i < 60; i++) {
        const time = `10:${i.toString().padStart(2, '0')}`;
        let score = 50 + Math.sin(i * 0.2) * 30 + (Math.random() * 10 - 5);

        // Clamp score
        score = Math.max(0, Math.min(100, score));

        const point: SessionPoint = { time, score };

        // Simulate Events
        if (i === 15) {
            point.chaos = true;
            moments.push({ time, type: 'CHAOS', description: 'Chaos Spike Detected', score });
        }
        if (i === 35) {
            point.hype = true;
            moments.push({ time, type: 'HYPE', description: 'Hype Train Started', score });
        }
        if (i === 42) {
            point.donation = { user: 'SuperFan_01', amount: 500, currency: 'BITS' };
            donationsList.push({ time, user: 'SuperFan_01', amount: 500, message: 'Keep it up!' });
            moments.push({ time, type: 'DONATION', description: 'Large Donation: 500 bits', score });
        }
        if (i === 10) {
            point.donation = { user: 'NewViewer', amount: 100, currency: 'BITS' };
            donationsList.push({ time, user: 'NewViewer', amount: 100, message: 'First time here!' });
        }
        if (i === 55) {
            point.hype = true;
            moments.push({ time, type: 'HYPE', description: 'Hype Train Level 2', score });
        }

        data.push(point);
    }
    return { data, moments, donationsList };
};

const { data: mockSessionData, moments: mockMoments, donationsList: mockDonations } = generateSessionData();

export const sessionData = mockSessionData;
export const keyMoments = mockMoments;
export const donations = mockDonations;

export const topChatters: Chatter[] = [
    { rank: 1, name: "TopFan_99", score: 1250, badge: "👑" },
    { rank: 2, name: "Mod_Beast", score: 980, badge: "🛡️" },
    { rank: 3, name: "LulW_Spammer", score: 850, badge: "🤡" },
    { rank: 4, name: "Gamer_123", score: 720, badge: "🎮" },
    { rank: 5, name: "Lurker_NoMore", score: 600, badge: "👁️" },
    { rank: 6, name: "Chatter_Six", score: 550, badge: "💬" },
    { rank: 7, name: "Chatter_Seven", score: 500, badge: "💬" },
    { rank: 8, name: "Chatter_Eight", score: 450, badge: "💬" },
];
