require('dotenv').config();
const { scanRepo } = require('./src/services/scannerService');

(async () => {
    try {
        console.log("Testing scanRepo directly...");
        // Assuming test user ID and github token
        // We'll just run it. If it fails due to auth, we'll see the exact error.
        // But if there's a reference error in catch, we'll see it bubble up here.

        // Grab a valid user ID from db
        const supabase = require('./src/config/supabase');
        const { data: user } = await supabase.from('profiles').select('id, github_token').limit(1).single();

        if (!user) {
            console.log("No user found");
            return;
        }

        console.log(`Starting scan for user ${user.id}...`);

        // Use a tiny repo that fails quickly or succeeds quickly
        const result = await scanRepo(user.id, 'https://github.com/Nexon-inc/Agent47', user.github_token, null);
        console.log("Scan Result:", result);
    } catch (e) {
        console.error("Test Script Error:", e);
    }
})();
