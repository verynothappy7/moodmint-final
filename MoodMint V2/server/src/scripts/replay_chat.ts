
import io from 'socket.io-client';
import fs from 'fs';
import path from 'path';

const fileArg = process.argv[2];
const speedMultiplier = parseFloat(process.argv[3] || '1.0');

if (!fileArg) {
    console.error("❌ Error: Please provide a recording file path.");
    console.error("Usage: ts-node replay_chat.ts <filename> [speed]");
    process.exit(1);
}

// Resolve path (try relative to current dir, or relative to data dir)
let filePath = path.resolve(fileArg);
if (!fs.existsSync(filePath)) {
    // try default data dir
    const dataDirFile = path.resolve(__dirname, '../../data/chat_recordings', fileArg);
    if (fs.existsSync(dataDirFile)) {
        filePath = dataDirFile;
    } else {
        console.error(`❌ File not found: ${filePath}`);
        process.exit(1);
    }
}

const logData: any[] = JSON.parse(fs.readFileSync(filePath, 'utf8'));
console.log(`\n🎬 LOADED: ${path.basename(filePath)}`);
console.log(`📊 MESSAGES: ${logData.length}`);
console.log(`🚀 SPEED: ${speedMultiplier}x\n`);

const socket = io('http://localhost:3002');

socket.on('connect', () => {
    console.log('✅ Connected to MoodMint Server');
    startReplay();
});

function startReplay() {
    console.log("▶️  Starting Replay...");
    const playbackStart = Date.now();

    logData.forEach((entry, index) => {
        // Adjust delay by speed multiplier
        const delay = entry.offset / speedMultiplier;

        setTimeout(() => {
            // Log to console locally so we see progress
            console.log(`[${(entry.offset / 1000).toFixed(1)}s] ${entry.user}: ${entry.text}`);

            // Emit to server
            socket.emit('simulate_message', {
                user: entry.user,
                message: entry.text
                // We could pass emotes too if the server used them, 
                // but currently SentimentEngine parses text.
            });

            if (index === logData.length - 1) {
                console.log("\n✅ Replay Finished!");
                setTimeout(() => process.exit(0), 1000);
            }

        }, delay);
    });
}
