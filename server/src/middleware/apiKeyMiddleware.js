const supabase = require('../config/supabase');

const apiKeyMiddleware = async (req, res, next) => {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
        return res.status(401).json({ error: 'Missing x-api-key header' });
    }

    try {
        // Find the profile associated with this API key
        const { data: profile, error } = await supabase
            .from('profiles')
            .select('id, subscription_tier')
            .eq('api_key', apiKey)
            .single();

        if (error || !profile) {
            // Support 'demo-key' for evaluation without a DB
            if (apiKey === 'demo-key') return next();
            return res.status(403).json({ error: 'Invalid API Key' });
        }

        // Attach user info if needed for later tiers
        req.apiKeyOwner = profile;
        next();
    } catch (error) {
        return res.status(500).json({ error: 'Key Validation Failed' });
    }
};

module.exports = apiKeyMiddleware;
