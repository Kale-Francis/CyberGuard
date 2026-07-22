const listUserRepos = async (githubToken) => {
    try {
        const octokitModule = await import('@octokit/rest');
        const Octokit = octokitModule.Octokit || octokitModule.default?.Octokit || octokitModule.default;

        const octokit = new Octokit({
            auth: githubToken
        });

        const { data } = await octokit.rest.repos.listForAuthenticatedUser({
            sort: 'updated',
            direction: 'desc',
            per_page: 100,
            visibility: 'all'
        });

        return data.map(repo => ({
            id: repo.id,
            name: repo.full_name,
            html_url: repo.html_url,
            description: repo.description,
            language: repo.language,
            updated_at: repo.updated_at,
            private: repo.private
        }));

    } catch (error) {
        console.error('GitHub API Error:', error.message);
        throw new Error('Failed to fetch repositories from GitHub');
    }
};

const getRepoTree = async (owner, repo, githubToken) => {
    try {
        const octokitModule = await import('@octokit/rest');
        const Octokit = octokitModule.Octokit || octokitModule.default?.Octokit || octokitModule.default;

        const octokit = new Octokit({
            auth: githubToken
        });

        // Fetch the recursive tree from the default branch (HEAD)
        // Note: For very large repos, this might truncate.
        const { data } = await octokit.rest.git.getTree({
            owner,
            repo,
            tree_sha: 'HEAD',
            recursive: '1'
        });

        // Filter out trees (directories), only return files for selection,
        // or return everything and let the frontend build the UI tree.
        // It's usually better to return everything and let the frontend construct the tree
        // but for simplicity, we'll return the raw tree array.
        return data.tree;

    } catch (error) {
        console.error('GitHub API Tree Error:', error.message);
        throw new Error('Failed to fetch repository tree from GitHub');
    }
};

module.exports = { listUserRepos, getRepoTree };
