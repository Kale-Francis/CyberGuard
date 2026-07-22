const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Use Service Role for Admin tasks

const isConfigValid = (val) => val && val !== 'undefined' && !val.includes('placeholder');

const supabase = (isConfigValid(supabaseUrl) && isConfigValid(supabaseKey))
    ? createClient(supabaseUrl, supabaseKey)
    : {
        auth: {
            getUser: () => ({ data: { user: null }, error: 'Mock Client' }),
            admin: {
                generateLink: () => ({ data: { properties: { action_link: 'http://localhost:3000/verify-mock' } }, error: null })
            }
        },
        from: (table) => {
            const chain = {
                select: () => chain,
                eq: () => chain,
                order: () => chain,
                insert: () => chain,
                update: () => chain,
                upsert: () => chain,
                delete: () => chain,
                single: () => Promise.resolve({ data: {}, error: null }),
                maybeSingle: () => Promise.resolve({ data: null, error: null }),
                then: (cb) => Promise.resolve(cb({ data: [], error: null }))
            };
            return chain;
        }
    };

module.exports = supabase;
