/**
 * Applies an AI-generated fix directly to a GitHub repository using Octokit.
 *  
 * @param {string} repoUrl - The URL of the repository (e.g., https://github.com/owner/repo)
 * @param {string} filePath - Path to the file relative to repo root
 * @param {string} originalSnippet - The snippet being replaced (for exact match)
 * @param {string} fixSnippet - The new code to insert
 * @param {string} githubToken - OAuth token for authentication
 * @param {string} gitName - Optional name for the commit
 * @param {string} gitEmail - Optional email for the commit
 * @returns {Promise<{success: boolean, commitUrl?: string, error?: string}>}
 */
const applyFixToGithub = async (repoUrl, filePath, originalSnippet, fixSnippet, githubToken, gitName, gitEmail) => {
    if (!githubToken) throw new Error('GITHUB_CLEARANCE_REQUIRED: Link account to deploy patches.');

    const octokitModule = await import('@octokit/rest');
    const Octokit = octokitModule.Octokit || octokitModule.default?.Octokit || octokitModule.default;
    const octokit = new Octokit({ auth: githubToken });

    const fixId = `fix_${Date.now()}`;

    try {
        const parts = repoUrl.replace('.git', '').split('/');
        const owner = parts[parts.length - 2];
        const repo = parts[parts.length - 1];

        // Ensure GitHub API compatibility: No backslashes, no leading slashes
        const cleanFilePath = filePath.replace(/\\/g, '/').replace(/^\//, '');

        console.log(`[CyberGuard] Realizing Patch via API | ID: ${fixId} | TARGET: ${owner}/${repo}/${cleanFilePath}`);
        const octokit = new Octokit({ auth: githubToken });

        // 1. Fetch File Content
        const { data: fileData } = await octokit.rest.repos.getContent({
            owner,
            repo,
            path: cleanFilePath
        });

        if (Array.isArray(fileData) || !fileData.content) {
            throw new Error(`FILE_NOT_FOUND: ${cleanFilePath} does not exist or is a directory.`);
        }

        let content = Buffer.from(fileData.content, 'base64').toString('utf-8');

        let patched = false;
        if (content.includes(originalSnippet)) {
            content = content.replace(originalSnippet, fixSnippet);
            patched = true;
        } else {
            console.warn('[CyberGuard] Exact snippet match failed, attempting fuzzy line-based patch...');

            // Fallback: Line-by-line whitespace-agnostic match
            const origLines = originalSnippet.split('\n').map(l => l.trim()).filter(l => l);
            if (origLines.length > 0) {
                const fileLines = content.split('\n');
                for (let i = 0; i < fileLines.length; i++) {
                    if (fileLines[i].trim() === origLines[0]) {
                        // Candidate found, check subsequent lines
                        let match = true;
                        let snippetIdx = 1;
                        let scannerIdx = i + 1;

                        while (snippetIdx < origLines.length && scannerIdx < fileLines.length) {
                            if (fileLines[scannerIdx].trim() === '') { scannerIdx++; continue; } // skip empty file lines
                            if (origLines[snippetIdx] === '') { snippetIdx++; continue; } // skip empty snippet lines

                            if (fileLines[scannerIdx].trim() !== origLines[snippetIdx]) {
                                match = false;
                                break;
                            }
                            scannerIdx++;
                            snippetIdx++;
                        }

                        if (match && snippetIdx === origLines.length) {
                            // Perfect fuzzy match found! Replace lines from i to scannerIdx
                            fileLines.splice(i, scannerIdx - i, fixSnippet);
                            content = fileLines.join('\n');
                            patched = true;
                            break;
                        }
                    }
                }
            }
        }

        if (!patched) {
            throw new Error('PATCH_ALIGNMENT_FAILED: Offending snippet has changed or AI formatting mismatched. Rescan required.');
        }

        // 4. Commit and Push natively via GitHub API
        console.log(`[CyberGuard] Deploying Patch: COMMIT_PUSH API | ID: ${fixId}`);
        const newContentBase64 = Buffer.from(content).toString('base64');

        await octokit.rest.repos.createOrUpdateFileContents({
            owner,
            repo,
            path: cleanFilePath,
            message: "🛡️ [CyberGuard] Security Patch: Auto-remediation of detected vulnerability",
            content: newContentBase64,
            sha: fileData.sha,
            committer: {
                name: gitName || "CyberGuard AI",
                email: gitEmail || "bot@cyberguard.ai"
            },
            author: {
                name: gitName || "CyberGuard AI",
                email: gitEmail || "bot@cyberguard.ai"
            }
        });

        return { success: true };

    } catch (err) {
        console.error('[FixService] Patch deployment failed:', err.response?.data || err.message);
        return { success: false, error: err.response?.data?.message || err.message };
    }
};

module.exports = { applyFixToGithub };
