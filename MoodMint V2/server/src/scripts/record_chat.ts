
import tmi from 'tmi.js';
import fs from 'fs';
import path from 'path';

// Parse CLI args
const targetChannel = process.argv[2] || 'xqc';
// Parse arg 3: If it's a number, treat as target message count. Default 1000.
const targetCount = parseInt(process.argv[3] || '1000', 10);

const logDir = path.resolve(__dirname, '../../data/chat_recordings');
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

const filename = `recording_${targetChannel}_${Date.now()}.json`;
const logPath = path.join(logDir, filename);

console.log(`\n🔴 STARTING RECORDING: ${targetChannel}`);
console.log(`🎯 Target: ${targetCount} messages`);
console.log(`💾 Saving to: ${filename}\n`);

const client = new tmi.Client({
    channels: [targetChannel]
});

const streamLog: any[] = [];
const startTime = Date.now();

// Safety timeout: 2 hours max
const MAX_TIME = 2 * 60 * 60 * 1000;
setTimeout(() => {
    console.log(`\n🛑 Safety Timeout (2h) reached.`);
    cleanup();
    process.exit(0);
}, MAX_TIME);

client.connect().catch(console.error);

client.on('message', (channel, tags, message, self) => {
    const now = Date.now();

    // Capture
    const entry = {
        offset: now - startTime,
        user: tags['display-name'] || 'Anonymous',
        text: message,
        emotes: tags.emotes || null
    };

    streamLog.push(entry);

    // Feedback every 10 messages
    if (streamLog.length % 10 === 0) {
        process.stdout.write(`\r📥 Captured ${streamLog.length} / ${targetCount} messages...`);
    }

    // Auto-save every 500 messages
    if (streamLog.length % 500 === 0) {
        saveFile();
    }

    // Check Limit
    if (streamLog.length >= targetCount) {
        console.log(`\n\n✅ Target reached! (${streamLog.length} messages)`);
        cleanup();
        process.exit(0);
    }
});

function saveFile() {
    fs.writeFileSync(logPath, JSON.stringify(streamLog, null, 2));
}

function cleanup() {
    saveFile();
    console.log(`✅ Recording Complete! Saved to ${filename}`);
    client.disconnect();
}

// Handle exit
process.on('SIGINT', () => {
    console.log(`\n⚠️ Interrupted! Saving data...`);
    cleanup();
    process.exit();
});
