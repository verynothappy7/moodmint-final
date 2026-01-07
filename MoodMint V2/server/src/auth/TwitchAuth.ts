export class TwitchAuth {
    private static clientId = process.env.TWITCH_CLIENT_ID || 'your_client_id';
    private static clientSecret = process.env.TWITCH_CLIENT_SECRET || 'your_client_secret';
    private static redirectUri: string; // Declared here, value set in getAuthUrl

    public static getAuthUrl(): string {
        const scopes = [
            'user:read:email',
            'chat:read',
            'chat:edit',
            'channel:read:subscriptions',
            'bits:read',
            'channel:manage:predictions',
            'channel:read:predictions'
        ].join(' ');

        // [RICK FIX] Robust Handling: Trim spaces and remove trailing slashes from Env Vars
        let baseUrl = (process.env.SERVER_URL || 'http://localhost:3002').trim();
        if (baseUrl.endsWith('/')) {
            baseUrl = baseUrl.slice(0, -1);
        }

        this.redirectUri = `${baseUrl}/auth/twitch/callback`;
        const encodedScopes = encodeURIComponent(scopes);

        const uri = `https://id.twitch.tv/oauth2/authorize?client_id=${this.clientId}&redirect_uri=${encodeURIComponent(this.redirectUri)}&response_type=code&scope=${encodedScopes}`;

        console.log('[Auth Debug] Base URL:', baseUrl);
        console.log('[Auth Debug] Redirect URI:', this.redirectUri);

        return uri;
    }

    public static async exchangeCode(code: string): Promise<string | null> {
        try {
            // Ensure redirectUri is set before using it.
            // In a typical flow, getAuthUrl would be called first, setting this.redirectUri.
            // If not, it might be undefined, leading to issues.
            // A more robust solution might involve passing redirectUri as an argument or
            // ensuring getAuthUrl is always called before exchangeCode.
            if (!this.redirectUri) {
                console.error('[Auth] redirectUri is not set. Call getAuthUrl first.');
                return null;
            }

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
