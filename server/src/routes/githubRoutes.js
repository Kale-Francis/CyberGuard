const express = require('express');
const router = express.Router();
const { listUserRepos, getRepoTree } = require('../services/githubService');
const authenticateUser = require('../middleware/authMiddleware');

// Get User Repositories
// Expects: Authorization: Bearer <supabase_jwt>
// Expects: x-github-token: <github_oauth_token>
router.get('/repos', authenticateUser, async (req, res) => {
    const githubToken = req.headers['x-github-token'];

    if (!githubToken) {
        return res.status(400).json({ error: 'GitHub Token required in x-github-token header' });
    }

    try {
        const repos = await listUserRepos(githubToken);
        res.json(repos);
    } catch (error) {
        res.status(502).json({ error: error.message });
    }
});

// Get Repository File Tree
// Expects: Authorization: Bearer <supabase_jwt>
// Expects: x-github-token: <github_oauth_token>
router.get('/:owner/:repo/tree', authenticateUser, async (req, res) => {
    const { owner, repo } = req.params;
    const githubToken = req.headers['x-github-token'];

    if (!githubToken) {
        return res.status(400).json({ error: 'GitHub Token required in x-github-token header' });
    }

    try {
        const tree = await getRepoTree(owner, repo, githubToken);
        res.json(tree);
    } catch (error) {
        res.status(502).json({ error: error.message });
    }
});

module.exports = router;
