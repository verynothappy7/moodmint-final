const { exec } = require('child_process');

console.log("--- Verifying Client Build ---");
console.log("Running TypeScript Compiler...");

exec('npx tsc --noEmit', { cwd: __dirname }, (error, stdout, stderr) => {
    if (error) {
        console.error(`\x1b[31m[BUILD FAILED]\x1b[0m`);
        console.error(stdout);
        console.error(stderr);
        process.exit(1);
    } else {
        console.log(`\x1b[32m[BUILD SUCCESS]\x1b[0m`);
        console.log("No TypeScript errors found in Client.");
    }
});
