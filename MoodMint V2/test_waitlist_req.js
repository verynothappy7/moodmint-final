
// Using native fetch for Node v18+
async function test() {
    try {
        console.log("Sending request to http://localhost:3002/api/waitlist...");
        const res = await fetch('http://localhost:3002/api/waitlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'test_verification_03@moodmint.com' })
        });

        console.log("Status:", res.status);
        const text = await res.text();
        console.log("Response:", text);
    } catch (e) {
        console.error("Error:", e);
    }
}

test();
