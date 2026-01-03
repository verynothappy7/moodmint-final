# MoodMint v2 Architecture

## Overview
MoodMint v2 is a real-time mood analysis application for Twitch/YouTube chats. It processes chat streams to derive a "mood score" and visualizes it via a "Mint Gauge".

## Tech Stack
- **Client**: Vite + React + TypeScript + Tailwind + Recharts + Framer-Motion
- **Server**: Node.js + Express + Socket.io + tmi.js
- **Shared**: TypeScript Interfaces & JSON Schemas

## Monorepo Structure
The project is organized as a lightweight monorepo to ensure type safety across the full stack.

```
/
├── client/                 # Frontend Application
│   ├── src/
│   │   ├── components/     # React Components (Gauge, Charts)
│   │   ├── hooks/          # Socket.io hooks
│   │   └── stores/         # State management
│   ├── vite.config.ts
│   └── package.json
│
├── server/                 # Backend Application
│   ├── src/
│   │   ├── analysis/       # Sentiment Analysis Logic
│   │   ├── services/       # Twitch/YouTube Integrations
│   │   └── events/         # Socket Event Handlers
│   ├── data/
│   │   └── twitch_lexicon.json # Sentiment Dictionary
│   ├── index.ts
│   └── package.json
│
├── shared/                 # Single Source of Truth
│   ├── socket-events.ts    # TypeScript Shared Interfaces
│   └── socket-events.schema.json # Runtime Validation Schema
│
├── docker-compose.yml      # Orchestration
└── ARCHITECTURE.md         # This Document
```

## Shared Folder Rationale
The `/shared` directory is critical for maintaining consistency between the client and server.
1.  **Type Safety**: Both frontend and backend import from `socket-events.ts` to ensure they are always in sync regarding event payloads.
2.  **Runtime Validation**: `socket-events.schema.json` allows for runtime payload validation (optional but recommended for robust systems) and can be used by non-TS services if the architecture expands.
3.  **contract-first development**: Defining the events here forces a clear API contract before implementation logic begins.

## Data Flow
1.  **Ingestion**: Server connects to Twitch/YouTube chat via `tmi.js` / API.
2.  **Processing**: Message tokens are matched against `twitch_lexicon.json`.
3.  **Analysis**:
    *   Score calculated (weighted average of recent messages).
    *   Trend determined (rising/falling).
    *   Intervention triggers checked (e.g., too much chaos).
4.  **Broadcast**: Real-time updates sent via Socket.io to connected clients.
5.  **Visualization**: Client renders the updates using Framer Motion and Recharts.
