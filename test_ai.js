const aiService = require('./server/src/services/aiService');
const dotenv = require('dotenv');
dotenv.config({ path: './server/.env' }); // Load API keys for AI models

const testCode = `
# .env file
DB_PASSWORD="real_prod_password_123!"
STRIPE_SECRET_KEY="sk_live_51Habcdefg1234567890"
`;

async function run() {
    console.log("Analyzing Code...");
    try {
        const result = await aiService.analyzeCode('.env', testCode);
        console.log("RESULT:", JSON.stringify(result, null, 2));
    } catch (e) {
        console.error("ERROR:", e);
    }
}

run();
