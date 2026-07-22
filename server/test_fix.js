require('dotenv').config();
const aiService = require('./src/services/aiService');

const mockCode = `
const express = require('express');
const app = express();

function getUser(req, res) {
    const id = req.query.id;
    // BAD: SQL Injection vulnerability
    const query = "SELECT * FROM users WHERE id = " + id;
    db.execute(query);
    res.send("success");
}

app.listen(3000);
`;

(async () => {
    try {
        console.log("1. Starting AI Analysis on dummy code...");
        const result = await aiService.analyzeCode('test_vuln.js', mockCode, '');

        if (!result.vulnerabilities || result.vulnerabilities.length === 0) {
            console.log("No vulnerabilities found by AI to test.");
            return;
        }

        const vuln = result.vulnerabilities[0];
        console.log("2. AI Found Issue:", vuln.title || vuln.description);
        console.log("\n[BEFORE - AI SNIPPET]\n" + vuln.snippet);
        console.log("\n[AFTER - AI SUGGESTION]\n" + (vuln.suggestion || vuln.suggestion));

        console.log("\n3. Attempting to apply patch exactly as fixService.js does...");
        let content = mockCode;

        if (content.includes(vuln.snippet)) {
            content = content.replace(vuln.snippet, vuln.suggestion);
            console.log("\n✅ [SUCCESS] Patch applied directly by exact string match!");
            console.log("\n--- NEW FILE CONTENT ---");
            console.log(content);
            console.log("------------------------");
        } else {
            console.error("\n❌ [ERROR] PATCH_ALIGNMENT_FAILED: exact string match failed.");
            console.log("The AI returned a snippet that differs from the raw file content (whitespace/indentation differences).");

            // Try to find where it diverges
            console.log("\nComparing characters...");
            let snippet = vuln.snippet;
            let startIdx = content.indexOf(snippet.trim().substring(0, 10)); // find start
            if (startIdx !== -1) {
                let actual = content.substring(startIdx, startIdx + snippet.length + 10);
                console.log("File has: \n", actual);
                console.log("AI says: \n", snippet);
            }
        }
    } catch (e) {
        console.error("Error:", e);
    }
})();
