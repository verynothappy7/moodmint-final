
import fs from 'fs';
import path from 'path';

// Config
const DURATION_SECONDS = 300; // 5 mins
const TOTAL_MESSAGES = 1500; // ~300 msgs/min (High Intensity)
const FILENAME = `recording_synthetic_high_intensity_${Date.now()}.json`;

const USERS = ['User1', 'PogChamp2000', 'LUL_Fan', 'Mod_Admin', 'Newbie', 'Sniper', 'Gamer123', 'StreamFan', 'Troll420', 'HypeTrain'];
const MESSAGES = [
    "POG", "LUL", "KEKW", "OMEGALUL", "Clap", "GG", "EZ", "what??", "insane",
    "rigged", "throw", "god gamer", "fail", "nooo", "yep", "nope", "???", "!!!",
    "clip it", "I was here", "hi youtube", "poggers", "sadge", "monkaW"
];

const logDir = path.resolve(__dirname, '../../data/chat_recordings');
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

console.log(`Generating ${TOTAL_MESSAGES} messages over ${DURATION_SECONDS}s...`);

const streamLog = [];

// Distribution: Sine wave to simulate "Bursts"
for (let i = 0; i < TOTAL_MESSAGES; i++) {
    // Normal distribution-ish for timing
    const progress = i / TOTAL_MESSAGES;
    const timeBase = progress * DURATION_SECONDS * 1000;

    // Add some randomness and "clumping"
    const jitter = (Math.random() - 0.5) * 500;
    const offset = Math.floor(timeBase + jitter);

    streamLog.push({
        offset: Math.max(0, offset),
        user: USERS[Math.floor(Math.random() * USERS.length)],
        text: MESSAGES[Math.floor(Math.random() * MESSAGES.length)],
        emotes: null // Simple text for now
    });
}

// Sort by offset
streamLog.sort((a, b) => a.offset - b.offset);

const filePath = path.join(logDir, FILENAME);
fs.writeFileSync(filePath, JSON.stringify(streamLog, null, 2));

console.log(`✅ Generated ${FILENAME} with ${streamLog.length} messages.`);
console.log(`OUTPUT_FILE: ${FILENAME}`);
