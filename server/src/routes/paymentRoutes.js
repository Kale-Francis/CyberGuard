const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { verifyTransaction } = require('../services/paystackService');
const authenticateUser = require('../middleware/authMiddleware');
const supabase = require('../config/supabase');

// ── Helper: activate subscription after confirmed payment ──────────────────
const activateSubscription = async (userId, reference, plan = 'pro') => {
    await supabase
        .from('profiles')
        .update({
            subscription_tier: plan,
            subscription_status: 'active',
            pending_payment_ref: null,      // Clear the pending ref
            last_payment_ref: reference
        })
        .eq('id', userId);
};

// ── Save Pending Reference (called BEFORE Paystack popup opens) ────────────
// Client should call this to persist the reference so a refresh can recover.
router.post('/pending', authenticateUser, async (req, res) => {
    const { reference, plan } = req.body;
    const userId = req.user.id;

    if (!reference) return res.status(400).json({ error: 'Reference required' });

    try {
        await supabase
            .from('profiles')
            .update({
                pending_payment_ref: reference,
                subscription_status: 'pending'
            })
            .eq('id', userId);

        res.json({ message: 'Pending reference saved' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ── Verify Payment (Mocked for open-source mode) ─────────────────────
router.get('/verify/:reference', authenticateUser, async (req, res) => {
    const { reference } = req.params;
    const userId = req.user.id;

    try {
        const plan = 'pro'; // Default mock plan
        await activateSubscription(userId, reference, plan);
        res.json({ success: true, message: 'Subscription activated (Mock Mode)' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ── Recovery Check (called on Dashboard load) ──────────────────────────────
// If a pending_payment_ref exists in the DB, try to verify it silently.
// This recovers from page refreshes, crashed tabs, network drops mid-payment.
router.post('/recover', authenticateUser, async (req, res) => {
    const userId = req.user.id;

    try {
        const { data: profile } = await supabase
            .from('profiles')
            .select('pending_payment_ref, subscription_status')
            .eq('id', userId)
            .single();

        if (!profile?.pending_payment_ref || profile.subscription_status === 'active') {
            return res.json({ recovered: false });
        }

        // We have a pending reference — verify it with Paystack
        const data = await verifyTransaction(profile.pending_payment_ref);

        if (data.status === 'success') {
            const plan = data.metadata?.plan || 'pro';
            await activateSubscription(userId, profile.pending_payment_ref, plan);
            return res.json({ recovered: true, message: 'Subscription recovered successfully' });
        }

        // Payment was abandoned — clear the pending ref
        await supabase
            .from('profiles')
            .update({ pending_payment_ref: null, subscription_status: 'inactive' })
            .eq('id', userId);

        res.json({ recovered: false });
    } catch (error) {
        console.error('[CyberGuard] Payment recovery error:', error.message);
        res.json({ recovered: false });
    }
});

// ── Paystack Webhook (server-side, guaranteed delivery) ───────────────────
// Paystack calls this endpoint directly when payment succeeds, regardless of
// what happens on the client. This is the gold-standard safety net.
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    const hash = crypto
        .createHmac('sha512', secret)
        .update(req.body)
        .digest('hex');

    // Verify the request is genuinely from Paystack
    if (hash !== req.headers['x-paystack-signature']) {
        return res.status(401).send('Unauthorized');
    }

    const event = JSON.parse(req.body);

    if (event.event === 'charge.success') {
        const { reference, customer, metadata } = event.data;
        const email = customer?.email;
        const plan = metadata?.plan || 'pro';

        try {
            // Find the user by email in the profiles table
            const { data: profile } = await supabase
                .from('profiles')
                .select('id')
                .eq('email', email)
                .maybeSingle();

            if (profile) {
                await activateSubscription(profile.id, reference, plan);
                console.log(`[CyberGuard Webhook] Subscription activated for ${email} via reference ${reference}`);
            } else {
                console.warn(`[CyberGuard Webhook] No profile found for email: ${email}`);
            }
        } catch (err) {
            console.error('[CyberGuard Webhook] Error processing charge.success:', err.message);
        }
    }

    // Always respond 200 quickly so Paystack doesn't retry
    res.status(200).send('OK');
});

module.exports = router;
