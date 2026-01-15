# Deployment Preparation

- [x] Analyze project structure and configuration
- [x] Port Socket Logic to client-next
    - [x] Update tsconfig.json for shared alias
    - [x] Update socket-provider.tsx
    - [x] Install missing dependencies (ajv)
- [x] Configure Deployment
    - [x] Create server deployment config (Railway)
    - [x] Verify client build for Netlify
- [x] Verify Legacy Client (Vite)
    - [x] Run live local test (Legacy)
- [x] Deploy Legacy Client
    - [x] Update netlify.toml
    - [x] Copy shared folder for build safety
- [x] Rebrand to MoodMint
    - [x] Update index.html
    - [x] Update Layouts and Pages
- [x] Launch
    - [x] Commit and Push changes (User Action - Git not in PATH)
    - [x] Push Server (Render)
    - [x] Push Client (Netlify)
- [x] Production Configuration
    - [x] Implement CORS Fix (Server)
    - [x] Configure Environment Variables (Netlify/Render)
    - [x] Verify content of TwitchAuth.ts
    - [x] Fix Stranded Astronaut (Redirect)
        - [x] Update Server Callback Redirect
        - [x] Verify Client Token Handling

# Post-Launch Polish
- [x] Fix Overlay Issues
- [x] Remove Timeframe Selection from Graphs (Dashboard/Analytics)
- [x] Verify Dashboard "Key Moments" and "Chatters" are empty (No Fake Data)
- [x] Update Report Email to `makizenin893@gmail.com` (PDF Generator)
- [x] Fix Payment Method / Integration (Dodo Payments Integrated)
- [x] Implement Payment Verification (Webhook)
    - [x] Update DB Schema (email, subscription_status, expiry_date)
    - [x] Update Twitch Auth (Scope: user:read:email)
    - [x] Install @dodopayments/express
    - [x] Create Webhook Route
- [x] Implement Cancellation Flow
    - [x] Handle 'subscription.cancelled' webhook
    - [x] Add 'Manage Subscription' button to Settings

# Marketing Strategy: "Operation Chaos" 🚀

## 1. The Target List (SullyGnome)
- [ ] Go to **SullyGnome.com**
- [ ] Filter: **Language: English**, **Game: Just Chatting / Valorant / League**
- [ ] **Viewers: 75 - 200** ("Goldilocks Zone" - Big enough to chat, small enough to read DMs).

## 2. The Cold DM Script (20/day)
- **Platform:** Twitter/Discord (Not Twitch Whispers).
- **Tone:** Viewer, not Salesman.
- **Script:**
> **Subject:** I made a chaos meter for your stream
> "Yo [Streamer Name],
> I was watching your stream when you [mention specific moment].
> I built an AI tool called MoodMint. It listens to your chat and literally explodes your overlay when the vibe gets toxic or hype. I think your chat would break it in like 5 minutes.
> It’s in Beta. I’ll give you a free Pro key if you just try it on stream once.
> Here’s a 10-second clip of what it looks like: [LINK]
> Down to break it?"

## 3. The "Trojan Horse" (Watermark)
- **Mechanic:** Free Tier gets full physics BUT must keep "MoodMint Beta" watermark visible.
- **Loop:** Viewer asks "What is that?" -> Streamer says "MoodMint" -> Viewer visits site.

## 4. Build in Public (The Tech Flex)
- **Platforms:** r/Twitch, r/OBS, r/SideProject.
- **Headline:** "I built an AI Sentiment Engine for OBS that explodes when chat gets toxic. Roast my code."
- **Content:** Show "Shatter" animation & Physics logic.
- **Call to Action:** "Looking for beta testers."
