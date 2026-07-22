require('dotenv').config();
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());

// Webhook MUST be registered before express.json() — needs raw body for HMAC verification
app.use('/api/payments/webhook', require('./routes/paymentRoutes'));

app.use(express.json());

const { sendWelcomeEmail, sendVerificationEmail, sendSupportEmail } = require('./services/emailService');
const apiKeyMiddleware = require('./middleware/apiKeyMiddleware');
const supabaseAdmin = require('./config/supabase');

// ── Signup ──────────────────────────────────────────────────────────────────
app.post('/api/auth/signup', async (req, res) => {
    const { email, password, username, fullName } = req.body;

    if (!email || !password || !username) {
        return res.status(400).json({ error: 'Email, password, and username are required.' });
    }

    // ── Blocked Domains ────────────────────────────────────────────────
    const BLOCKED_DOMAINS = [
        'example.com', 'test.com', 'test.org', 'example.org', 'example.net',
        'mailinator.com', 'guerrillamail.com', 'tempmail.com', 'throwam.com',
        'yopmail.com', 'sharklasers.com', 'dispostable.com', 'trashmail.com',
        'fakeinbox.com', 'maildrop.cc', 'getnada.com', 'spam4.me'
    ];
    const emailDomain = email.split('@')[1]?.toLowerCase();
    if (!emailDomain || BLOCKED_DOMAINS.includes(emailDomain)) {
        return res.status(400).json({ error: 'Please use a real email address. Temporary or example emails are not accepted.' });
    }
    // ── End Blocked Domains ────────────────────────────────────────────

    try {
        // ── Collision Guard ────────────────────────────────────────────
        // Check username uniqueness BEFORE creating an auth user to avoid
        // orphaned Supabase auth records with no corresponding profile.
        const { data: existingUsername } = await supabaseAdmin
            .from('profiles')
            .select('id')
            .eq('username', username.toLowerCase().trim())
            .maybeSingle();

        if (existingUsername) {
            return res.status(409).json({ error: 'Username already taken. Please choose a different one.' });
        }

        // Email uniqueness is also enforced by Supabase auth, but we surface
        // a cleaner message here rather than the raw Supabase error.
        const { data: existingEmail } = await supabaseAdmin
            .from('profiles')
            .select('id')
            .eq('email', email.toLowerCase().trim())
            .maybeSingle();

        if (existingEmail) {
            return res.status(409).json({ error: 'An account with this email already exists. Try logging in.' });
        }
        // ── End Collision Guard ────────────────────────────────────────

        // Use admin.generateLink for signup: doing this creates the new unconfirmed user
        // AND returns the verification link without triggering Supabase's default email sender.
        const siteUrl = process.env.SITE_URL || 'https://cyber-guard-nine.vercel.app';

        const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
            type: 'signup',
            email: email.toLowerCase().trim(),
            password: password,
            options: {
                redirectTo: `${siteUrl}/login`
            },
            data: {
                username: username.toLowerCase().trim(),
                full_name: fullName
            }
        });

        if (linkError) throw linkError;

        // Auto-upgrade special account to Pro tier
        const isProEmail = email.toLowerCase().endsWith('.pro') ||
            email.toLowerCase().endsWith('@cyberguard.pro') ||
            email.toLowerCase().trim() === 'nexonicindustries@gmail.com';

        if (isProEmail) {
            if (linkData?.user?.id) {
                // Update Auth metadata
                await supabaseAdmin.auth.admin.updateUserById(linkData.user.id, {
                    user_metadata: { tier: 'enterprise' }
                });
                // Update Profile row
                await supabaseAdmin.from('profiles').update({ subscription_tier: 'enterprise' }).eq('id', linkData.user.id);
                console.log(`[CyberGuard] COMMANDER_TIER_GRANTED to ${email}`);
            }
        }

        const verificationLink = linkData?.properties?.action_link || null;

        // AWAIT emails — critical for Vercel/serverless stability
        // Serverless environments terminate the process as soon as the response is sent.
        await sendWelcomeEmail(email);
        if (verificationLink) {
            await sendVerificationEmail(email, verificationLink);
        }

        res.status(200).json({ message: 'Account created successfully', email });
    } catch (error) {
        console.error('[CyberGuard] Signup Error:', error);
        res.status(500).json({ error: error.message || 'Signup failed' });
    }
});

// ── API Key Management ───────────────────────────────────────────────────────
app.post('/api/auth/rotate-key', require('./middleware/authMiddleware'), async (req, res) => {
    try {
        const userId = req.user.id;
        const newKey = `cg_sk_${crypto.randomBytes(24).toString('hex')}`;

        const { error } = await supabaseAdmin
            .from('profiles')
            .update({ api_key: newKey })
            .eq('id', userId);

        if (error) throw error;

        res.json({ apiKey: newKey });
    } catch (error) {
        console.error('[CyberGuard] Key Rotation Error:', error);
        res.status(500).json({ error: error.message || 'Failed to rotate API key' });
    }
});

// ── Support ─────────────────────────────────────────────────────────────────
app.post('/api/support', require('./middleware/authMiddleware'), async (req, res) => {
    const { message } = req.body;
    const userEmail = req.user.email;
    const username = req.user.user_metadata?.username;

    if (!message) return res.status(400).json({ error: 'Message is required' });

    try {
        await sendSupportEmail(userEmail, message, username);
        res.json({ success: true, message: 'Support request sent' });
    } catch (error) {
        console.error('[CyberGuard] Support API Error:', error);
        res.status(500).json({ error: 'Failed to send support request' });
    }
});
app.use('/api/scan', require('./routes/scanRoutes'));
app.use('/api/github', require('./routes/githubRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));

// ── Public API ─────────────────────────────────────────────────────────
app.post('/api/v1/analyze', apiKeyMiddleware, async (req, res) => {
    const { code, language } = req.body;
    try {
        const analysis = await require('./services/aiService').analyzeCode('snippet.' + language, code);
        res.json(analysis);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ── Diagnostics ───────────────────────────────────────────────────────
app.get('/api/diag', (req, res) => {
    res.json({
        ok: true,
        env: {
            SUPABASE_URL: !!process.env.SUPABASE_URL,
            SUPABASE_SERVICE_ROLE_KEY: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
            GITHUB_CLIENT_ID: !!process.env.GITHUB_CLIENT_ID,
            GEMINI_API_KEY: !!process.env.GEMINI_API_KEY,
            PAYSTACK_SECRET_KEY: !!process.env.PAYSTACK_SECRET_KEY,
            SMTP_USER: !!process.env.SMTP_USER,
            NODE_ENV: process.env.NODE_ENV
        },
        node: process.version,
        time: new Date().toISOString()
    });
});

// ── Global Error Handler ──────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('[CyberGuard Global Error Handled]:', err);

    // Normalize error for response
    const errorResponse = {
        error: 'INTERNAL_SERVER_ERROR',
        message: typeof err === 'string' ? err : (err.message || 'An unexpected error occurred'),
        path: req.path,
    };

    if (process.env.NODE_ENV === 'development') {
        errorResponse.stack = err.stack;
    }

    res.status(500).json(errorResponse);
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`[CyberGuard] System Monitor Active on port ${PORT}`);
    });
}

module.exports = app;
