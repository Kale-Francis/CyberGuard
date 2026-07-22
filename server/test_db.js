require('dotenv').config();
const supabase = require('./src/config/supabase');

(async () => {
    try {
        console.log("Testing DB Insert...");

        // 1. Get a recent scan
        const { data: scan, error: scanError } = await supabase
            .from('scans')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

        if (scanError || !scan) {
            console.error("No scans found:", scanError);
            return;
        }

        console.log("Found Scan ID:", scan.id);

        // 2. Insert dummy vuln
        const vulnsToInsert = [{
            scan_id: scan.id,
            file_path: 'test_file.js',
            line_number: 10,
            severity: 'critical',
            type: 'security',
            description: 'Test vulnerability insert from debug script',
            ai_suggestion: 'Fix it',
            snippet: 'const a = 1;'
        }];

        const { data, error } = await supabase.from('vulnerabilities').insert(vulnsToInsert).select();

        if (error) {
            console.error("Insert failed:", error);
        } else {
            console.log("Insert succeeded!", data);
        }
    } catch (e) {
        console.error("Error:", e);
    }
})();
