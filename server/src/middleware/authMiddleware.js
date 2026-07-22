const supabase = require('../config/supabase');

const authenticateUser = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ error: 'Missing Authorization Header' });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Malformed Authorization Header' });
    }

    try {
        const { data: { user }, error } = await supabase.auth.getUser(token);

        if (error || !user) {
            // FALLBACK FOR DEVELOPMENT WITHOUT SUPABASE
            const isMock = !process.env.SUPABASE_URL ||
                process.env.SUPABASE_URL === 'undefined' ||
                process.env.SUPABASE_URL.includes('placeholder');

            if (isMock) {
                console.warn('[Auth] Mocking user session for dev...');
                req.user = { id: 'mock-user-123', email: 'dev@cyberguard.ai' };
                return next();
            }
            throw error || new Error('Invalid User');
        }

        req.user = user;
        next();
    } catch (err) {
        console.error('[CyberGuard Auth Crash]:', err);
        const details = typeof err === 'string' ? err : (err.message || 'Unknown auth error');
        res.status(401).json({
            error: 'AUTHENTICATION_FAILED',
            message: 'Invalid or Expired Token',
            details: details
        });
    }
};

module.exports = authenticateUser;
