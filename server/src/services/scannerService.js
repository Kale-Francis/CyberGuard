const fs = require('fs');
const path = require('path');
const util = require('util');
const crypto = require('crypto');
const axios = require('axios');
const AdmZip = require('adm-zip');
const aiService = require('./aiService');
const supabase = require('../config/supabase');
const os = require('os');

// Vercel / Serverless Compatibility: Use OS temp directory
const TEMP_DIR = path.join(os.tmpdir(), 'cyberguard-scans');
if (!fs.existsSync(TEMP_DIR)) {
    fs.mkdirSync(TEMP_DIR, { recursive: true });
}

// Helper to determine if a file is likely text-based
const isTextFile = (filePath) => {
    const ext = path.extname(filePath).toLowerCase();
    const binaryExtensions = new Set([
        '.png', '.jpg', '.jpeg', '.gif', '.ico', '.svg', '.webp', // Images
        '.mp4', '.mov', '.avi', '.webm', '.flv',                  // Video
        '.mp3', '.wav', '.flac', '.ogg',                         // Audio
        '.zip', '.tar', '.gz', '.7z', '.rar',                     // Archives
        '.exe', '.dll', '.so', '.bin', '.obj', '.pyc',           // Binaries
        '.pdf', '.epub', '.docx', '.xlsx',                       // Docs
        '.woff', '.woff2', '.ttf', '.eot'                        // Fonts
    ]);
    if (binaryExtensions.has(ext)) return false;

    // Check if file is too large (e.g. > 1MB) to prevent memory issues
    try {
        const stats = fs.statSync(filePath);
        if (stats.size > 1024 * 1024) return false;
    } catch (e) {
        return false;
    }

    return true;
};

// Helper to recursively read files with exhaustive coverage
const getFiles = (dir, fileList = [], baseDir = null) => {
    if (!baseDir) baseDir = dir;
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);

        // Skip common large/binary/noise directories
        const skippedDirs = ['.git', 'node_modules', 'dist', 'build', 'vendor', '.next', '.cache', 'coverage', 'tmp'];

        if (stat.isDirectory()) {
            if (!skippedDirs.includes(file)) {
                getFiles(filePath, fileList, baseDir);
            }
        } else {
            // "Scan Everything Text" Policy
            if (isTextFile(filePath)) {
                fileList.push(filePath);
            }
        }
    }
    return fileList;
};

// Generates a visual tree map of the project for context
const generateProjectMap = (dir, prefix = '', isLast = true, maxDepth = 2, currentDepth = 0) => {
    if (currentDepth > maxDepth) return '';

    let map = '';
    const name = path.basename(dir);
    map += prefix + (isLast ? '└── ' : '├── ') + name + '\n';

    const files = fs.readdirSync(dir).filter(f => !['.git', 'node_modules', 'dist', 'build', '.next'].includes(f));
    const newPrefix = prefix + (isLast ? '    ' : '│   ');

    for (let i = 0; i < files.length; i++) {
        const filePath = path.join(dir, files[i]);
        if (i > 8) { // Limit breadth significantly to keep context clean
            map += newPrefix + '... (truncated)\n';
            break;
        }

        const isLastInDir = i === files.length - 1 || i === 8;
        if (fs.statSync(filePath).isDirectory()) {
            map += generateProjectMap(filePath, newPrefix, isLastInDir, maxDepth, currentDepth + 1);
        } else {
            map += newPrefix + (isLastInDir ? '└── ' : '├── ') + files[i] + '\n';
        }
    }
    return map;
};

const scanRepo = async (userId, repoUrl, githubToken = null, selectedPaths = null, existingScanId = null) => {
    // If we have an existing scan ID from the queue, use it as the temp working dir name
    const scanId = existingScanId || crypto.randomUUID();
    const tempDir = path.join(TEMP_DIR, scanId);

    const parts = repoUrl.replace('.git', '').split('/');
    const owner = parts[parts.length - 2];
    const repo = parts[parts.length - 1];

    let scanRecord = null;
    try {
        if (existingScanId) {
            // Pick up the queued scan and mark as scanning
            const { data: scan, error: scanError } = await supabase
                .from('scans')
                .update({ status: 'scanning' })
                .eq('id', existingScanId)
                .select()
                .single();
            if (scanError) throw new Error(scanError.message);
            scanRecord = scan;
        } else {
            // Legacy/direct flow: Create Scan Record immediately
            const { data: scan, error: scanError } = await supabase
                .from('scans')
                .insert({
                    user_id: userId,
                    repo_url: repoUrl,
                    status: 'scanning'
                })
                .select()
                .single();

            if (scanError) throw new Error(scanError.message);
            scanRecord = scan;
        }

        // 2. Download Repo Zip (authenticated if token provided)
        console.log(`[CyberGuard] Protocol: FETCH_ZIP_ARTIFACT | URL: ${repoUrl}`);
        const zipUrl = `https://api.github.com/repos/${owner}/${repo}/zipball`;

        let headers = {
            'Accept': 'application/vnd.github.v3+json',
            'User-Agent': 'CyberGuard-Scanner'
        };
        if (githubToken) {
            headers['Authorization'] = `Bearer ${githubToken}`;
        }

        const response = await axios({
            method: 'GET',
            url: zipUrl,
            responseType: 'stream',
            headers
        });

        const zipPath = path.join(TEMP_DIR, `${scanId}.zip`);
        const writer = fs.createWriteStream(zipPath);
        response.data.pipe(writer);

        await new Promise((resolve, reject) => {
            writer.on('finish', resolve);
            writer.on('error', reject);
        });

        console.log(`[CyberGuard] Protocol: EXTRACT_ARTIFACT`);
        const zip = new AdmZip(zipPath);
        zip.extractAllTo(tempDir, true);
        fs.unlinkSync(zipPath);

        // GitHub zips contain a single root folder (e.g. Nexon-inc-Agent47-sha)
        const extractedDirs = fs.readdirSync(tempDir);
        let workingDir = tempDir;
        if (extractedDirs.length === 1) {
            const singleDirPath = path.join(tempDir, extractedDirs[0]);
            if (fs.statSync(singleDirPath).isDirectory()) {
                workingDir = singleDirPath;
            }
        }

        // 3. Structure Mapping
        console.log(`[CyberGuard] Protocol: MAP_HIERARCHY`);
        const projectMap = generateProjectMap(workingDir);
        console.log(`[CyberGuard] HIERARCHY_MAP_L1:\n${projectMap}`);

        // 4. Exhaustive File Discovery (Filtered by selectedPaths if provided)
        console.log(`[CyberGuard] Protocol: EXHAUSTIVE_DISCOVERY_START`);
        let files = getFiles(workingDir);

        // Ensure README is always captured for the summary if it exists (mostly for full scans)
        const readmePath = files.find(f => path.basename(f).toLowerCase() === 'readme.md');
        const readmeContent = readmePath ? fs.readFileSync(readmePath, 'utf-8') : null;

        if (selectedPaths && selectedPaths.length > 0) {
            console.log(`[CyberGuard] Filtering scope to ${selectedPaths.length} selected paths`);
            files = files.filter(filePath => {
                const relPath = path.relative(workingDir, filePath).replace(/\\/g, '/');
                // Include if the file IS the selected path OR is INSIDE the selected folder tree
                return selectedPaths.some(sp => relPath === sp || relPath.startsWith(sp + '/'));
            });
        } else {
            // FULL SCAN OPTIMIZATION: Prioritize critical files first, but process ALL of them
            const highPriorityExts = ['.js', '.ts', '.py', '.go', '.java', '.cs', '.php', '.rb', '.cpp', '.c'];
            const importantPaths = ['.env', 'docker-compose.yml', 'package.json', 'requirements.txt'];

            files = files.sort((a, b) => {
                const aName = path.basename(a).toLowerCase();
                const bName = path.basename(b).toLowerCase();
                const aPriority = importantPaths.includes(aName) ? 2 : (highPriorityExts.includes(path.extname(a)) ? 1 : 0);
                const bPriority = importantPaths.includes(bName) ? 2 : (highPriorityExts.includes(path.extname(b)) ? 1 : 0);
                return bPriority - aPriority; // Descending
            });

            // Limit removed: Now scans the entire repository
        }

        const totalFiles = files.length;
        console.log(`[CyberGuard] DISCOVERY_COMPLETE | NODES_IDENTIFIED_IN_SCOPE: ${totalFiles}`);

        let highRiskCount = 0;
        let productionIssueCount = 0;
        let securityVulnCount = 0;

        // 5. Methodical Analysis (Node by Node)
        for (const filePath of files) {
            const content = fs.readFileSync(filePath, 'utf-8');
            const relativePath = path.relative(workingDir, filePath).replace(/\\/g, '/');

            console.log(`[CyberGuard] Analyzing Node: ${relativePath} (${content.length} chars)`);

            const analysis = await aiService.analyzeCode(relativePath, content, projectMap);

            if (analysis.vulnerabilities?.length > 0) {
                const vulnsToInsert = analysis.vulnerabilities.map(v => ({
                    scan_id: scanRecord.id, // Now uses scanRecord
                    file_path: relativePath,
                    line_number: v.line,
                    severity: v.severity,
                    type: v.type || 'security',
                    description: v.snippet ? `${v.description}\n\n[OFFENDING_CODE]\n${v.snippet}` : v.description,
                    ai_suggestion: v.suggestion || v.fix
                }));

                const { error: insertError } = await supabase.from('vulnerabilities').insert(vulnsToInsert);
                if (insertError) {
                    console.error('[CyberGuard] CRITICAL_ERROR: Failed to insert vulnerabilities:', insertError);
                }

                // Meta tracking
                vulnsToInsert.forEach(v => {
                    if (v.type === 'production_readiness') productionIssueCount++;
                    else securityVulnCount++;

                    if (v.severity === 'high' || v.severity === 'critical') {
                        highRiskCount++;
                    }
                });
            }
        }

        // 6. Generate Contextual Summary
        console.log(`[CyberGuard] Protocol: GENERATING_SUMMARY`);
        let finalSummary = '';

        try {
            finalSummary = await aiService.generateScanSummary({
                securityVulnCount,
                productionIssueCount,
                highRiskCount,
                totalFiles,
                readmeContent,
                selectedPaths,
                repoUrl
            });
        } catch (summaryErr) {
            console.error('[CyberGuard] Failed to generate AI summary, falling back to static:', summaryErr);
            if (securityVulnCount === 0 && productionIssueCount === 0) {
                finalSummary = `✅ SAFE_CLEARED: Scored 100/100 across ${totalFiles} nodes. No security or production bottlenecks detected. Codebase is deployment-ready.`;
            } else {
                finalSummary = `🔍 AUDIT_COMPLETE: Analyzed ${totalFiles} nodes. Found ${securityVulnCount} security vulnerabilities and ${productionIssueCount} production-readiness issues (mocks/stubs/TODOs). High-risk components detected: ${highRiskCount}.`;
            }
        }

        // Append meta tags for granular scans so the frontend can distinguish them without a DB migration
        if (selectedPaths && selectedPaths.length > 0) {
            finalSummary += `\n\n[GRANULAR_SCAN] [SCOPE: ${selectedPaths.join(',')}]`;
        }

        // 7. Update Scan Status
        await supabase.from('scans')
            .update({
                status: 'completed',
                risk_score: Math.min(100, (highRiskCount * 25) + (productionIssueCount * 10)),
                summary: finalSummary
            })
            .eq('id', scanRecord.id);

        return { success: true, scanId: scanRecord.id };

    } catch (error) {
        console.error('Scan failed:', error);

        // Update scan status to failed in DB
        if (scanRecord?.id) {
            await supabase.from('scans')
                .update({
                    status: 'failed',
                    summary: `CRITICAL_ERROR: ${error.message}`
                })
                .eq('id', scanRecord.id);
        }

        return { success: false, error: error.message };
    } finally {
        // Cleanup
        if (fs.existsSync(tempDir)) {
            fs.rmSync(tempDir, { recursive: true, force: true });
        }
    }
};

module.exports = { scanRepo };
