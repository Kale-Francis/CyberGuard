const axios = require('axios');
require('dotenv').config();

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

const paystack = axios.create({
    baseURL: 'https://api.paystack.co',
    headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json'
    }
});

const initializeTransaction = async (email, amount, plan = null) => {
    return {
        authorization_url: 'http://localhost:5173/dashboard?payment=success',
        reference: `mock_${Date.now()}`
    };
};

const verifyTransaction = async (reference) => {
    return {
        status: 'success',
        metadata: { plan: 'pro' },
        amount: 2900
    };
};

module.exports = { initializeTransaction, verifyTransaction };
