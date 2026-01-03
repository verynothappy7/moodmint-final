
import io from 'socket.io-client';
import fs from 'fs';
import path from 'path';

// Args: [recordingFile] [msgsPerMin] [durationSeconds]
const recordingFile = process.argv[2];
const msgsPerMin = parseInt(process.argv[3] || '60', 10);
const durationSecs = parseInt(process.argv[4] || '60', 10);

if (!recordingFile) {
    console.error("Usage: ts-node test_agc.ts <file> <msgsPerMin> <durationSecs>");
    process.exit(1);
}

const intervalMs = 60000 / msgsPerMin;
const socket = io('http://localhost:3002');
const rawData = fs.readFileSync(path.resolve(__dirname, '../../data/chat_recordings', recordingFile), 'utf-8');
const messages: any[] = JSON.parse(rawData);

console.log(`\n🧪 STARTING AGC TEST`);
console.log(`📂 Source: ${recordingFile}`);
console.log(`⚡ Rate: ${msgsPerMin} msgs/min (1 msg every ${intervalMs.toFixed(0)}ms)`);
console.log(`⏱️ Duration: ${durationSecs}s`);
console.log(`----------------------------------------`);

let sentCount = 0;
let msgIndex = 0;
const startTime = Date.now();

socket.on('connect', () => {
    console.log('✅ Connected to Server');

    const loop = setInterval(() => {
        // Check Duration
        if ((Date.now() - startTime) > (durationSecs * 1000)) {
            console.log(`\n🛑 Test Complete. Sent ${sentCount} messages.`);
            clearInterval(loop);
            socket.disconnect();
            process.exit(0);
        }

        // Loop through messages indefinitely
        const msg = messages[msgIndex % messages.length];

        socket.emit('simulate_message', msg.text);

        process.stdout.write(`\rPwning: ${sentCount++} | Last: ${msg.text.substring(0, 20)}...`);
        msgIndex++;

    }, intervalMs);
});
