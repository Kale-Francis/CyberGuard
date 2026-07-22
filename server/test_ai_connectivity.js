const { GoogleGenerativeAI } = require('@google/generative-ai');
const Groq = require('groq-sdk');
require('dotenv').config({ path: 'C:/Users/John Kyalo/Desktop/REPOS/CyberGuard/server/.env' });

async function testGemini(modelName) {
    console.log(`\nTesting Gemini with model: ${modelName}...`);
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error('❌ GEMINI_API_KEY missing');
        return;
    }
    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent('Return a JSON object: {"status": "ok"}');
        const text = (await result.response).text();
        console.log(`✅ Gemini ${modelName} Success:`, text);
    } catch (e) {
        console.error(`❌ Gemini ${modelName} Failed:`, e.message);
    }
}

async function testGroq() {
    console.log('\nTesting Groq...');
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
        console.error('❌ GROQ_API_KEY missing');
        return;
    }
    try {
        const groq = new Groq({ apiKey });
        const completion = await groq.chat.completions.create({
            messages: [{ role: 'user', content: 'Return a JSON object: {"status": "ok"}' }],
            model: 'llama-3.3-70b-versatile',
        });
        console.log('✅ Groq Success:', completion.choices[0]?.message?.content);
    } catch (e) {
        console.error('❌ Groq Failed:', e.message);
    }
}

async function run() {
    await testGemini('gemini-3-flash-preview'); // What is currently in the code
    await testGemini('gemini-1.5-flash'); // Recommended standard
    await testGemini('gemini-2.0-flash-exp'); // Latest experimental
    await testGroq();
}

run();
