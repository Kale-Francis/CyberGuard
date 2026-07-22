require('dotenv').config();
const aiService = require('./src/services/aiService');

const mockCode = `
function login(req, res) {
    const pwd = "admin_password123";
    // TODO: implement real auth
    if(req.password === pwd) {
        return res.send("Welcome");
    }
}
`;

(async () => {
    try {
        console.log("Starting analysis...");
        const result = await aiService.analyzeCode('test_file.js', mockCode, '├── test_file.js\n');
        console.log("Result:", JSON.stringify(result, null, 2));
    } catch (e) {
        console.error("Error:", e);
    }
})();
