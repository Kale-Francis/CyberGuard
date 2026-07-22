const { GoogleGenerativeAI } = require('@google/generative-ai');
const Groq = require('groq-sdk');
require('dotenv').config();

// Gemini Initialization
const geminiApiKey = process.env.GEMINI_API_KEY;
let geminiModel = null;
if (geminiApiKey && geminiApiKey !== 'undefined') {
    try {
        const genAI = new GoogleGenerativeAI(geminiApiKey);
        geminiModel = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
    } catch (e) {
        console.error('❌ Failed to initialize Gemini:', e.message);
    }
} else {
    console.warn('⚠️ Gemini API Key missing. AI scans will be disabled.');
}

// Groq Initialization (Fallback)
const groqApiKey = process.env.GROQ_API_KEY;
let groq = null;
if (groqApiKey && groqApiKey !== 'undefined') {
    try {
        groq = new Groq({ apiKey: groqApiKey });
    } catch (e) {
        console.error('❌ Failed to initialize Groq:', e.message);
    }
} else {
    console.warn('⚠️ Groq API Key missing. Fallback AI disabled.');
}

module.exports = {
    gemini: geminiModel,
    groq: groq
};
