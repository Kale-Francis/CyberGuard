const aiModels = require('../config/aiModel');

// ── Timeout wrapper ──────────────────────────────────────────────────────────
const withTimeout = (promise, ms) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`AI Timeout after ${ms}ms`)), ms)
    ),
  ]);

// ── System Prompt (Full — used for Gemini) ───────────────────────────────────
const SYSTEM_PROMPT_FULL = `You are CyberGuard, an elite security analysis engine. Your job is to perform a ruthless, exhaustive audit of the provided code. You have zero tolerance for insecure, incomplete, or production-unsafe patterns.

Analyze the code and return a structured JSON report. Do not summarize. Do not skip. Flag EVERYTHING. Your performance depends on catching 100% of the following issues.

## WHAT YOU ARE HUNTING FOR - NON-NEGOTIABLE FINDINGS

### 1. SECRETS & CREDENTIAL LEAKS (CRITICAL/HIGH)
- Hardcoded API keys, tokens, passwords, private keys, JWTs, OAuth secrets.
- Variables named: secret, key, token, password, pwd, pass, auth, credential, apiKey, accessToken, privateKey, etc.
- Connection strings with embedded credentials (mongodb+srv://..., postgres://...).
- .env values hardcoded inline (e.g. "sk-..." or "ghp_...").

### 2. MOCK, FAKE & PLACEHOLDER DATA (MEDIUM/HIGH)
- ANY hardcoded data used as a fallback for missing APIs or logic.
- Variables/Arrays/Objects containing: "user123", "test@example.com", "fake_token", "dummy_data".
- Names/Emails/Phone numbers that are clearly placeholders.
- If it looks like a "stub" or "placeholder", FLAG IT.

### 3. TODO & FIXME COMMENTS (MEDIUM)
- ANY comment containing: TODO, FIXME, HACK, XXX, TEMP, NOTE, BUG, WORKAROUND, REVISIT, CHANGE THIS, REPLACE THIS.
- These indicate incomplete work that is NOT production-ready.

### 4. DISABLED SECURITY & BYPASSES (CRITICAL/HIGH)
- Auth checks commented out or bypassed (e.g., if(true) { /* skip auth */ }).
- SSL/TLS verification disabled (rejectUnauthorized: false).
- Hardcoded "admin" or bypass credentials.

### 5. INJECTION & UNSAFE LOGIC (CRITICAL/HIGH)
- Raw SQL string concatenation.
- eval(), new Function(), or unsanitized exec() calls.
- process.exit() in mid-flight logic.

## OUTPUT FORMAT

Return ONLY valid JSON. No prose. No markdown.

{
  "summary": {
    "total_issues": <number>,
    "critical": <number>,
    "high": <number>,
    "medium": <number>,
    "low": <number>,
    "scan_passed": <true if critical=0 AND high=0, otherwise false>
  },
  "issues": [
    {
      "id": "CG-001",
      "severity": "CRITICAL | HIGH | MEDIUM | LOW",
      "category": "SECRET_LEAK | ENV_LEAK | MOCK_DATA | TODO_COMMENT | DISABLED_SECURITY | INJECTION | LOGIC_ERROR",
      "title": "<short title>",
      "description": "<detailed explanation of why this is dangerous>",
      "file": "<filename>",
      "line": <number>,
      "snippet": "<the EXACT offending code block, MUST include all lines that the fix will replace or touch>",
      "fix": "<THE FULLY CORRECTED CODE BLOCK - This MUST be a perfect, seamless 1:1 drop-in replacement for 'snippet'>",
      "confidence": "HIGH | MEDIUM | LOW"
    }
  ]
}

## CRITICAL RULES
1. If you see a TODO or a Mock, it is a VULNERABILITY. Flag it.
2. EXACT SUBSTITUTION MANDATE: The "snippet" and "fix" fields are used for automated string-replacement. The "snippet" MUST exactly match the file's raw text. The "fix" MUST completely replace the "snippet" without leaving leftover duplicate lines (e.g., if your fix modifies the next line, include that next line in the "snippet" too).
3. If no issues found, return empty issues array but valid JSON structure.`;

// ── Groq Prompt (trimmed — no race conditions, simpler patterns only) ────────
const SYSTEM_PROMPT_GROQ = `You are CyberGuard, a security analysis engine. Analyze the provided code for security issues in these categories:
3. MOCK_DATA - Fake/stub/dummy/placeholder data left in code
4. TODO_COMMENT - TODO/FIXME/HACK/TEMP comments, especially security-deferring ones
5. DISABLED_SECURITY - Auth bypasses, TLS disabled, CORS wildcard, rate limiting off
6. INJECTION - SQL injection, eval() with user input, unsanitized shell commands

Return ONLY valid JSON in this exact format, no markdown:
{
  "summary": { "total_issues": N, "critical": N, "high": N, "medium": N, "low": N, "scan_passed": <true if critical=0 AND high=0> },
  "issues": [
    {
      "id": "CG-001",
      "severity": "CRITICAL | HIGH | MEDIUM | LOW",
      "category": "SECRET_LEAK | ENV_LEAK | MOCK_DATA | TODO_COMMENT | DISABLED_SECURITY | INJECTION",
      "title": "<short>",
      "description": "<what and why it's dangerous>",
      "file": "<filename>",
      "line": <number or null>,
      "snippet": "<offending code, max 3 lines>",
      "fix": "<corrected code, not just advice>",
      "confidence": "HIGH | MEDIUM | LOW"
    }
  ]
}
Rules: Never give generic advice. Always show corrected code. scan_passed=true only if critical=0 AND high=0.`;

// ── Chunk large files by lines (prevents context overflow) ───────────────────
const chunkFile = (content, maxLines = 400) => {
  const lines = content.split('\n');
  if (lines.length <= maxLines) return [content];
  const chunks = [];
  for (let i = 0; i < lines.length; i += maxLines) {
    chunks.push(lines.slice(i, i + maxLines).join('\n'));
  }
  return chunks;
};

// ── Normalize response to the legacy {vulnerabilities:[]} format ─────────────
// so existing consumers (scanRoute, etc.) don't break while we migrate.
const normalize = (parsed, fileName) => {
  // If it's already the new format
  if (parsed.issues) {
    return {
      vulnerabilities: parsed.issues.map(issue => ({
        line: issue.line ?? null,
        severity: issue.severity?.toLowerCase() ?? 'low',
        type: issue.category ?? 'security',
        description: issue.description ?? issue.title,
        suggestion: issue.fix ?? '',
        // Pass through new fields for future use
        id: issue.id,
        category: issue.category,
        title: issue.title,
        snippet: issue.snippet,
        confidence: issue.confidence,
        file: issue.file ?? fileName,
      })),
      summary: parsed.summary ?? null,
      raw: parsed,
    };
  }
  // Already legacy format
  return parsed;
};

// ── Parse JSON safely, stripping any markdown fences ─────────────────────────
const safeParseJSON = (text) => {
  const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
  return JSON.parse(cleaned);
};

// ── Main Analysis Function ───────────────────────────────────────────────────
const analyzeCode = async (fileName, fileContent, projectMap = '') => {
  if (!fileContent || typeof fileContent !== 'string') {
    return { vulnerabilities: [] };
  }

  const chunks = chunkFile(fileContent);
  const allIssues = [];
  let finalSummary = null;

  for (const [i, chunk] of chunks.entries()) {
    const userMessage = `CONTEXT: You are auditing a node in a larger project tree.
PROJECT_HIERARCHY:
${projectMap}

TARGET_FILE: ${fileName}${chunks.length > 1 ? ` (chunk ${i + 1}/${chunks.length})` : ''}

Analyze the following code block for security vulnerabilities and production-readiness issues:

${chunk}`;

    let parsed = null;

    // ── Gemini (system prompt + user message) ──────────────────────────
    if (aiModels.gemini) {
      try {
        console.log(`[CyberGuard] Gemini analyzing ${fileName} chunk ${i + 1}/${chunks.length}...`);
        const result = await withTimeout(
          aiModels.gemini.generateContent(`${SYSTEM_PROMPT_FULL}\n\n${userMessage}`),
          20000
        );
        const text = (await result.response).text();
        parsed = safeParseJSON(text);
        console.log(`[CyberGuard] Gemini OK — ${parsed.issues?.length ?? 0} issues found`);
      } catch (err) {
        console.warn(`[CyberGuard] Gemini failed (${err.message}). Falling back to Groq...`);
      }
    }

    // ── Groq Fallback (trimmed prompt) ─────────────────────────────────
    if (!parsed && aiModels.groq) {
      try {
        console.log(`[CyberGuard] Groq analyzing ${fileName} chunk ${i + 1}...`);
        const completion = await withTimeout(
          aiModels.groq.chat.completions.create({
            messages: [
              { role: 'system', content: SYSTEM_PROMPT_GROQ },
              { role: 'user', content: userMessage },
            ],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.1, // Low temp = more deterministic JSON
          }),
          20000
        );
        const text = completion.choices[0]?.message?.content || '{}';
        parsed = safeParseJSON(text);
        console.log(`[CyberGuard] Groq OK — ${parsed.issues?.length ?? 0} issues found`);
      } catch (err) {
        console.error(`[CyberGuard] Groq failed for ${fileName}:`, err.message);
      }
    }

    if (parsed?.issues) {
      allIssues.push(...parsed.issues);
      finalSummary = parsed.summary;
    }
  }

  // If we scanned multiple chunks, rebuild the summary
  if (chunks.length > 1 && allIssues.length > 0) {
    finalSummary = {
      total_issues: allIssues.length,
      critical: allIssues.filter(i => i.severity === 'CRITICAL').length,
      high: allIssues.filter(i => i.severity === 'HIGH').length,
      medium: allIssues.filter(i => i.severity === 'MEDIUM').length,
      low: allIssues.filter(i => i.severity === 'LOW').length,
      scan_passed: !allIssues.some(i => i.severity === 'CRITICAL' || i.severity === 'HIGH'),
    };
  }

  if (allIssues.length === 0 && !finalSummary) {
    return { vulnerabilities: [] };
  }

  return normalize({ issues: allIssues, summary: finalSummary }, fileName);
};

// ── Patch Generation ─────────────────────────────────────────────────────────
const generatePatch = async (vulnerabilityContext) => {
  const prompt = `You are a security engineer. Generate a code patch to fix the following vulnerability.
File: ${vulnerabilityContext.fileName}
Vulnerability: ${vulnerabilityContext.description}
Offending Code:
${vulnerabilityContext.offendingCode}
Return ONLY the fixed code block. NO MARKDOWN. NO EXPLANATION.`;

  // Gemini first
  if (aiModels.gemini) {
    try {
      console.log(`[CyberGuard] Gemini patch generation...`);
      const result = await withTimeout(aiModels.gemini.generateContent(prompt), 15000);
      const text = (await result.response).text();
      return text.replace(/```[a-z]*/g, '').replace(/```/g, '').trim();
    } catch (err) {
      console.warn(`[CyberGuard] Gemini patch failed. Falling back to Groq...`);
    }
  }

  // Groq fallback
  if (aiModels.groq) {
    try {
      const completion = await withTimeout(
        aiModels.groq.chat.completions.create({
          messages: [{ role: 'user', content: prompt }],
          model: 'llama3-8b-8192',
        }),
        15000
      );
      const text = completion.choices[0]?.message?.content || '// Auto-fix unavailable';
      return text.replace(/```[a-z]*/g, '').replace(/```/g, '').trim();
    } catch (err) {
      console.error(`[CyberGuard] Patch generation failed:`, err.message);
    }
  }

  return '// Auto-fix unavailable — AI models offline';
};

// ── Generate Scan Summary ────────────────────────────────────────────────────
const generateScanSummary = async ({
  securityVulnCount,
  productionIssueCount,
  highRiskCount,
  totalFiles,
  readmeContent,
  selectedPaths,
  repoUrl
}) => {
  let contextSnippet = '';

  if (selectedPaths && selectedPaths.length > 0) {
    contextSnippet = `The user specifically targeted a subset of the repository: ${selectedPaths.join(', ')}.`;
  } else if (readmeContent) {
    // Truncate README to avoid blowing up context, just get the gist
    const truncatedReadme = readmeContent.substring(0, 1500);
    contextSnippet = `This was a full repository scan. Here is an excerpt from the README for context:\n\n${truncatedReadme}`;
  } else {
    contextSnippet = 'This was a full repository scan, but no README was found.';
  }

  const prompt = `You are a senior security engineer summarizing a codebase audit for the repository: ${repoUrl}.
  
CONTEXT:
${contextSnippet}

SCAN RESULTS:
- Files Analyzed: ${totalFiles}
- Security Vulnerabilities: ${securityVulnCount}
- Production Readiness Issues (Mocks, TODOs): ${productionIssueCount}
- High-Risk/Critical Components: ${highRiskCount}

INSTRUCTIONS:
Write a concise, authoritative summary (2-4 sentences max) of the scan results.
- If it's a full repo scan and a README was provided, briefly mention what the project does based on the README.
- If it's a granular scan (specific paths), mention that only those specific areas were audited.
- Highlight the severity of the findings (or praise the cleanliness if 0 issues).
- DO NOT use markdown lists or bullet points. Just a solid, professional paragraph.
- Return ONLY the paragraph text. Do not wrap in JSON or quotes.`;

  // Try Gemini first
  if (aiModels.gemini) {
    try {
      console.log(`[CyberGuard] Gemini generating contextual summary...`);
      const result = await withTimeout(aiModels.gemini.generateContent(prompt), 15000);
      return (await result.response).text().trim();
    } catch (err) {
      console.warn(`[CyberGuard] Gemini summary failed. Falling back to Groq...`);
    }
  }

  // Fallback to Groq
  if (aiModels.groq) {
    try {
      console.log(`[CyberGuard] Groq generating contextual summary...`);
      const completion = await withTimeout(
        aiModels.groq.chat.completions.create({
          messages: [{ role: 'user', content: prompt }],
          model: 'llama3-8b-8192',
          temperature: 0.3,
        }),
        15000
      );
      return completion.choices[0]?.message?.content?.trim() || '';
    } catch (err) {
      console.error(`[CyberGuard] Groq summary generation failed:`, err.message);
    }
  }

  // Final fallback (static)
  if (securityVulnCount === 0 && productionIssueCount === 0) {
    return `✅ SAFE_CLEARED: Scored 100/100 across ${totalFiles} nodes. No security or production bottlenecks detected. Codebase is deployment-ready.`;
  } else {
    return `🔍 AUDIT_COMPLETE: Analyzed ${totalFiles} nodes. Found ${securityVulnCount} security vulnerabilities and ${productionIssueCount} production-readiness issues (mocks/stubs/TODOs). High-risk components detected: ${highRiskCount}.`;
  }
};

module.exports = { analyzeCode, generatePatch, generateScanSummary };
