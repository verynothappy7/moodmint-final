export class TwitchAuth {
    private static clientId = process.env.TWITCH_CLIENT_ID || 'your_client_id';
    private static clientSecret = process.env.TWITCH_CLIENT_SECRET || 'your_client_secret';
    private static redirectUri = process.env.SERVER_URL
        ? `${process.env.SERVER_URL}/auth/twitch/callback`
        : 'http://localhost:3002/auth/twitch/callback';

    public static getAuthUrl(): string {
        const scopes = [
            'chat:read',
            'chat:edit',
            'channel:manage:predictions',
            'channel:read:predictions'
        ].join(' ');

        return `https://id.twitch.tv/oauth2/authorize?client_id=${this.clientId}&redirect_uri=${this.redirectUri}&response_type=code&scope=${scopes}`;
    }

    public static async exchangeCode(code: string): Promise<string | null> {
        try {
            const params = new URLSearchParams({
                client_id: this.clientId,
                client_secret: this.clientSecret,
                code: code,
                grant_type: 'authorization_code',
                redirect_uri: this.redirectUri
            });

            const response = await fetch('https://id.twitch.tv/oauth2/token', {
                method: 'POST',
                body: params
            });

            const data = await response.json();
            if (data.access_token) {
                console.log('[Auth] Successfully obtained User Access Token');
                return data.access_token;
            } else {
                console.error('[Auth] Failed to get token:', data);
                return null;
            }
        } catch (error) {
            console.error('[Auth] Network error exchanging code:', error);
            return null;
        }
    }
}
