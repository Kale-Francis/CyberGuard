const axios = require('axios');
require('dotenv').config();

const secretKey = process.env.PAYSTACK_SECRET_KEY;

const paystack = axios.create({
    baseURL: 'https://api.paystack.co',
    headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json'
    }
});

module.exports = paystack;
