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
    // Return empty data to prevent "Fake Data" confusion in Production
    // Ideally this would be replaced by a real API fetch hook in the component
    return {
        data: [],
        moments: [],
        donationsList: []
    };
};

const { data: mockSessionData, moments: mockMoments, donationsList: mockDonations } = generateSessionData();

export const sessionData: SessionPoint[] = mockSessionData;
export const keyMoments: KeyMoment[] = mockMoments;
export const donations: Donation[] = mockDonations;

export const topChatters: Chatter[] = [];
