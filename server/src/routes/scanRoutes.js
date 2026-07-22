const express = require('express');
const router = express.Router();
const { scanRepo } = require('../services/scannerService');
const authenticateUser = require('../middleware/authMiddleware');
const supabase = require('../config/supabase');
const aiService = require('../services/aiService');
const { applyFixToGithub } = require('../services/fixService');

// Simple memory store for demo rate limiting
const demoRateLimit = new Map();

// In-memory Job Queue to prevent concurrent heavy scans per user
const userScanQueues = {};

async function processUserQueue(userId) {
    if (!userScanQueues[userId] || userScanQueues[userId].jobs.length === 0) return;
    if (userScanQueues[userId].isProcessing) return;

    userScanQueues[userId].isProcessing = true;

    while (userScanQueues[userId].jobs.length > 0) {
        const job = userScanQueues[userId].jobs.shift();
        console.log(`[CyberGuard] Dequeueing scan job ${job.scanId} for user ${userId}`);

        try {
            const result = await scanRepo(userId, job.repoUrl, job.githubToken, job.selectedPaths, job.scanId);
            if (result.success) {
                console.log(`[CyberGuard] Scan ${result.scanId} completed sequentially.`);
            } else {
                console.error(`[CyberGuard] Scan failed sequentially: ${result.error}`);
            }
        } catch (e) {
            console.error(`[CyberGuard] Fatal queue failure for scan ${job.scanId}:`, e);
        }
    }

    userScanQueues[userId].isProcessing = false;
}

// Unauthenticated endpoint for Landing Page Live Demo
router.post('/demo', async (req, res) => {
    const { code } = req.body;
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

    if (!code || typeof code !== 'string') {
        return res.status(400).json({ error: 'Code snippet is required' });
    }

    if (code.length > 5000) {
        return res.status(413).json({ error: 'Snippet too large. Max 5000 characters.' });
    }

    // Rate limiting: max 5 requests per IP per 10 minutes
    const now = Date.now();
    const windowMs = 10 * 60 * 1000;
    const rateData = demoRateLimit.get(ip) || { count: 0, resetTime: now + windowMs };

    if (now > rateData.resetTime) {
        rateData.count = 0;
        rateData.resetTime = now + windowMs;
    }

    if (rateData.count >= 5) {
        return res.status(429).json({ error: 'Too many requests. Please sign up for full access.' });
    }

    rateData.count++;
    demoRateLimit.set(ip, rateData);

    try {
        console.log(`[CyberGuard] Real AI Demo Scan initiated for IP ${ip}`);
        // Run full AI analysis on the snippet
        const analysis = await aiService.analyzeCode('demo_snippet.js', code);

        // Transform backend vulnerability shape to match the simplified demo UI shape
        const findings = (analysis.vulnerabilities || []).map(v => ({
            level: v.severity === 'critical' ? 'CRITICAL' : v.severity === 'high' ? 'HIGH' : 'MEDIUM',
            type: v.type || 'vulnerability',
            line: v.line,
            file: v.file || 'demo_snippet.js',
            fix: v.suggestion || v.description
        }));

        if (findings.length === 0) {
            findings.push({
                level: 'PASS',
                type: 'NO_OBVIOUS_VULNERABILITIES',
                line: null,
                file: null,
                fix: 'No common issues detected in this snippet. Sign up to run an AST-level analysis across your entire repository.'
            });
        }

        res.json({ findings });
    } catch (error) {
        console.error('[CyberGuard] Demo scan failed:', error);
        res.status(500).json({ error: 'Failed to analyze code snippet.' });
    }
});
// Deduct Credits for Granular Scans
router.post('/deduct-credits', authenticateUser, async (req, res) => {
    const { amount } = req.body;
    const userId = req.user.id;

    if (!amount || amount <= 0) return res.status(400).json({ error: 'Invalid amount' });

    try {
        // Fetch current credits
        const { data: profile, error: fetchError } = await supabase
            .from('profiles')
            .select('credits')
            .eq('id', userId)
            .single();

        if (fetchError || !profile) return res.status(404).json({ error: 'User profile not found' });

        if (profile.credits < amount) {
            return res.status(402).json({ error: 'Insufficient credits for this operation.' });
        }

        // Deduct
        const { error: updateError } = await supabase
            .from('profiles')
            .update({ credits: profile.credits - amount })
            .eq('id', userId);

        if (updateError) throw updateError;

        res.json({ success: true, remainingCredits: profile.credits - amount });
    } catch (err) {
        console.error('[Credits] Deduction failed:', err);
        res.status(500).json({ error: 'Internal deduction error' });
    }
});

// Trigger a new scan
router.post('/', authenticateUser, async (req, res) => {
    const { repoUrl, selectedPaths } = req.body;
    const userId = req.user.id;
    const githubToken = req.headers['x-github-token'] || null;

    if (!repoUrl) {
        return res.status(400).json({ error: 'Repo URL is required' });
    }

    // Server-side safety: If granular, check for cost again (even though client should have deducted)
    // Here we'll just proceed as we expect the client to have called /deduct-credits first

    try {
        // Enqueue by creating a "pending" scan first
        const { data: scanRow, error: insertError } = await supabase
            .from('scans')
            .insert({
                user_id: userId,
                repo_url: repoUrl,
                status: 'pending', // Important: Starts outside of "scanning"
                summary: selectedPaths ? `\n\n[GRANULAR_SCAN] [SCOPE: ${selectedPaths.join(',')}]` : ''
            })
            .select()
            .single();

        if (insertError) {
            return res.status(500).json({ error: 'Failed to create pending scan record' });
        }

        // Add to pure in-memory queue
        if (!userScanQueues[userId]) {
            userScanQueues[userId] = { isProcessing: false, jobs: [] };
        }

        userScanQueues[userId].jobs.push({
            scanId: scanRow.id,
            repoUrl,
            githubToken,
            selectedPaths
        });

        // Fire processing loop
        processUserQueue(userId);

        res.status(202).json({ message: 'Scan queued', status: 'pending', scanId: scanRow.id });
    } catch (e) {
        console.error('[CyberGuard] Queue logic failed:', e);
        res.status(500).json({ error: 'Failed to queue scan' });
    }
});

// Get Scan History
router.get('/history', authenticateUser, async (req, res) => {
    const userId = req.user.id;
    const { data, error } = await supabase
        .from('scans')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// Get Single Scan Results
router.get('/:id', authenticateUser, async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    // Verify ownership
    const { data: scan, error: scanError } = await supabase
        .from('scans')
        .select('*, vulnerabilities(*)')
        .eq('id', id)
        .eq('user_id', userId) // RLS handles this too usually, but good double check
        .single();

    if (scanError) return res.status(404).json({ error: 'Scan not found' });
    res.json(scan);
});

// Apply a CyberFix
router.post('/fix/:id', authenticateUser, async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;
    const githubToken = req.headers['x-github-token'];
    const gitName = req.headers['x-git-name'];
    const gitEmail = req.headers['x-git-email'];

    if (!githubToken) {
        return res.status(400).json({ error: 'GITHUB_CLEARANCE_REQUIRED: Link account to deploy patches.' });
    }

    try {
        // 1. Fetch Vulnerability & Repo Info
        const { data: vuln, error: vulnError } = await supabase
            .from('vulnerabilities')
            .select('*, scans(repo_url)')
            .eq('id', id)
            .single();

        if (vulnError || !vuln) return res.status(404).json({ error: 'Vulnerability not found' });

        let snippetToReplace = '';
        if (vuln.description && vuln.description.includes('[OFFENDING_CODE]')) {
            snippetToReplace = vuln.description.split('[OFFENDING_CODE]\n')[1].trim();
        } else {
            snippetToReplace = vuln.snippet || ''; // Legacy fallback if any exist
        }

        // 2. Perform Real Patch
        const result = await applyFixToGithub(
            vuln.scans.repo_url,
            vuln.file_path,
            snippetToReplace, // The "before" code
            vuln.ai_suggestion || vuln.suggestion, // The "after" code
            githubToken,
            gitName,
            gitEmail
        );

        if (result.success) {
            res.json({ success: true, message: 'Patch deployed successfully to GitHub.' });
        } else {
            res.status(500).json({ error: result.error || 'Failed to apply patch' });
        }
    } catch (err) {
        console.error('[ScanRoutes] Fix failed:', err.response?.data || err);
        res.status(500).json({ error: err.response?.data?.message || err.message || 'Internal Server Error' });
    }
});

module.exports = router;
