import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Terminal, Key, Copy, CheckCircle, ExternalLink, Code, Layers, ShieldAlert, BookOpen, RefreshCw } from 'lucide-react';

const ApiTab = ({ apiKey, onRotate, isRotating }) => {
    const [copiedKey, setCopiedKey] = useState(false);
    const [copiedCode, setCopiedCode] = useState(false);
    const [activeLang, setActiveLang] = useState('curl');

    const handleCopyKey = () => {
        if (!apiKey) return;
        navigator.clipboard.writeText(apiKey);
        setCopiedKey(true);
        setTimeout(() => setCopiedKey(false), 2000);
    };

    const handleCopyCode = (text) => {
        navigator.clipboard.writeText(text);
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
    };

    const codeExamples = {
        curl: `curl -X POST https://cyberguard.api/v1/analyze \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: YOUR_API_KEY" \\
  -d '{
    "language": "javascript",
    "code": "const db = new Database('postgres://admin:password123@db.internal');"
  }'`,
        node: `const axios = require('axios');

async function analyzeCode() {
  try {
    const response = await axios.post('https://cyberguard.api/v1/analyze', {
      language: 'javascript',
      code: "const db = new Database('postgres://admin:password123@db.internal');"
    }, {
      headers: {
        'x-api-key': 'YOUR_API_KEY',
        'Content-Type': 'application/json'
      }
    });

    console.log(response.data);
  } catch (error) {
    console.error('Analysis failed:', error.message);
  }
}

analyzeCode();`,
        python: `import requests

url = "https://cyberguard.api/v1/analyze"
headers = {
    "x-api-key": "YOUR_API_KEY",
    "Content-Type": "application/json"
}
data = {
    "language": "javascript",
    "code": "const db = new Database('postgres://admin:password123@db.internal');"
}

response = requests.post(url, json=data, headers=headers)

if response.status_code == 200:
    print(response.json())
else:
    print(f"Error: {response.status_code}")`,
        ai_agent: `You are an expert AI developer assistant. Before finalizing any code changes in this project, you MUST scan the code for vulnerabilities using the CyberGuard API.

INSTRUCTIONS:
1. Extract the code snippet you intend to write or modify.
2. Send a POST request to https://cyberguard.api/v1/analyze
   Headers: 
   - x-api-key: YOUR_API_KEY
   - Content-Type: application/json
   Body: { "language": "<lang>", "code": "<raw_code>" }
3. If CyberGuard returns "issues", you MUST apply the "suggested_fix" provided in the response before presenting the code to the user.
4. Do not bypass this security check.`
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8 max-w-5xl"
        >
            {/* Header Section */}
            <div className="flex items-center gap-4 border-b border-white/5 pb-6">
                <div className="p-3 border border-cyber-orange/30 bg-cyber-orange/10 rounded-xl shadow-[0_0_15px_rgba(255,102,0,0.15)]">
                    <Terminal className="w-6 h-6 text-cyber-orange" />
                </div>
                <div>
                    <h2 className="text-lg font-mono font-bold text-white tracking-widest uppercase flex items-center gap-2">
                        CyberGuard REST API
                        <span className="text-[10px] bg-cyber-orange/20 text-cyber-orange px-2 py-0.5 rounded border border-cyber-orange/30">v1.0</span>
                    </h2>
                    <p className="text-xs text-gray-400 font-mono mt-1">Integrate AST-level vulnerability scanning directly into your CI/CD pipelines, custom tools, or platforms.</p>
                </div>
            </div>

            {/* Authentication & Keys */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-gradient-to-br from-[#0a0a0a] to-[#111] border border-white/10 rounded-2xl p-6 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyber-orange to-transparent opacity-50"></div>

                    <div className="flex items-start justify-between mb-5">
                        <div className="relative z-10">
                            <h3 className="font-mono text-sm text-white font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
                                <Key className="w-4 h-4 text-cyber-orange" />
                                API Authentication
                            </h3>
                            <p className="text-[11px] text-gray-500 font-mono">Include your key in the <code className="text-cyber-orange bg-cyber-orange/10 px-1 rounded">x-api-key</code> header for all requests.</p>
                        </div>
                        <button
                            onClick={onRotate}
                            disabled={isRotating}
                            className="relative z-10 text-[10px] font-mono font-bold text-white hover:text-black bg-white/5 hover:bg-cyber-orange border border-white/10 hover:border-cyber-orange px-3 py-1.5 rounded-lg transition-all disabled:opacity-50 flex items-center gap-2"
                        >
                            <RefreshCw className={`w-3 h-3 ${isRotating ? 'animate-spin' : ''}`} />
                            {isRotating ? 'ROTATING...' : 'ROTATE KEY'}
                        </button>
                    </div>

                    <div className="flex items-center gap-2 relative z-10">
                        <div className="flex-1 bg-black/80 border border-white/10 rounded-xl flex items-center overflow-hidden group-hover:border-cyber-orange/30 transition-colors">
                            <div className="px-3 py-3 border-r border-white/10 bg-white/5">
                                <ShieldAlert className="w-4 h-4 text-gray-500" />
                            </div>
                            <code className="px-4 py-3 text-sm text-cyber-orange font-mono select-all truncate flex-1 tracking-wider">
                                {apiKey || '••••••••••••••••••••••••••••••••'}
                            </code>
                        </div>
                        <button
                            onClick={handleCopyKey}
                            className="p-3 bg-white/5 hover:bg-cyber-orange/20 border border-white/10 hover:border-cyber-orange/50 rounded-xl transition-all flex items-center justify-center min-w-[52px]"
                            title="Copy API Key"
                        >
                            {copiedKey ? <CheckCircle className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5 text-gray-400" />}
                        </button>
                    </div>
                </div>

                <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-6 flex flex-col justify-center items-center text-center space-y-3">
                    <div className="w-10 h-10 rounded-full bg-cyber-orange/10 flex items-center justify-center mb-2">
                        <BookOpen className="w-5 h-5 text-cyber-orange" />
                    </div>
                    <h3 className="text-xs font-mono font-bold text-white uppercase tracking-widest">Technical Reference</h3>
                    <p className="text-[10px] text-gray-500 font-mono">Consult the full schema specifications, error codes, and rate limits.</p>
                    <Link to="/api-docs" target="_blank" className="text-[10px] text-black font-bold font-mono bg-cyber-orange hover:bg-white px-4 py-2 rounded-lg transition-colors mt-2 uppercase tracking-wide inline-flex items-center gap-2">
                        View Full Docs <ExternalLink className="w-3 h-3" />
                    </Link>
                </div>
            </div>

            {/* Quick Start / Code Snippets */}
            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden flex flex-col">
                <div className="flex items-center justify-between border-b border-white/5 bg-[#0f0f0f] px-6 py-4">
                    <div className="flex items-center gap-3">
                        <Code className="w-4 h-4 text-cyber-orange" />
                        <h3 className="font-mono text-sm font-bold text-white tracking-widest uppercase">Analyze Code Snippet</h3>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-green-500/10 text-green-400 border border-green-500/20 font-mono ml-2">POST /api/v1/analyze</span>
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row">
                    {/* Instructions Side */}
                    <div className="lg:w-1/3 p-6 border-b lg:border-b-0 lg:border-r border-white/5 bg-[#080808] space-y-4">
                        <p className="text-[11px] text-gray-400 font-mono leading-relaxed">
                            Send raw code strings to the AI engine for immediate analysis. The engine detects secrets, logic bombs, and common vulnerabilities.
                        </p>

                        <div className="space-y-3">
                            <div>
                                <h4 className="text-[9px] font-bold text-white uppercase tracking-widest font-mono mb-1">Parameters (JSON)</h4>
                                <ul className="text-[10px] text-gray-500 font-mono space-y-2">
                                    <li className="flex items-start gap-2">
                                        <code className="text-cyber-orange bg-cyber-orange/10 px-1 rounded">language</code>
                                        <span>(string) Required. e.g., 'javascript', 'python', 'go'.</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <code className="text-cyber-orange bg-cyber-orange/10 px-1 rounded">code</code>
                                        <span>(string) Required. The raw code snippet to analyze. Max 50,000 chars.</span>
                                    </li>
                                </ul>
                            </div>

                            <div className="pt-3 border-t border-white/5">
                                <h4 className="text-[9px] font-bold text-white uppercase tracking-widest font-mono mb-1">Response</h4>
                                <p className="text-[10px] text-gray-500 font-mono leading-relaxed">
                                    Returns a JSON object containing a <code className="text-white">summary</code> and an array of <code className="text-white">issues</code> categorized by severity and type.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Code Snippet Side */}
                    <div className="lg:w-2/3 flex flex-col bg-[#050505] relative">
                        {/* Tabs */}
                        <div className="flex items-center gap-1 p-2 border-b border-white/5 bg-[#0a0a0a] overflow-x-auto scrollbar-none">
                            {['curl', 'node', 'python', 'ai_agent'].map((lang) => (
                                <button
                                    key={lang}
                                    onClick={() => setActiveLang(lang)}
                                    className={`whitespace-nowrap px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded-md transition-colors ${activeLang === lang
                                        ? 'bg-cyber-orange/10 text-cyber-orange border border-cyber-orange/20'
                                        : 'text-gray-500 hover:text-gray-300 hover:bg-white/5 border border-transparent'
                                        }`}
                                >
                                    {lang === 'node' ? 'Node.js' : lang === 'ai_agent' ? 'AI Agent Prompt (.cursorrules)' : lang}
                                </button>
                            ))}

                            <div className="flex-1"></div>

                            <button
                                onClick={() => handleCopyCode(codeExamples[activeLang])}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition-colors"
                            >
                                {copiedCode ? <CheckCircle className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                                {copiedCode ? 'COPIED' : 'COPY'}
                            </button>
                        </div>

                        {/* Code Block */}
                        <div className="p-4 overflow-x-auto flex-1">
                            <pre className="text-[11px] font-mono leading-relaxed">
                                {/* Simple Syntax Highlighting Hack just for aesthetics */}
                                <code className="text-gray-300" dangerouslySetInnerHTML={{
                                    __html: codeExamples[activeLang]
                                        .replace(/"x-api-key: YOUR_API_KEY"/g, '<span class="text-green-400">"x-api-key: YOUR_API_KEY"</span>')
                                        .replace(/'x-api-key': 'YOUR_API_KEY'/g, '<span class="text-green-400">\'x-api-key\': \'YOUR_API_KEY\'</span>')
                                        .replace(/"YOUR_API_KEY"/g, '<span class="text-green-400">"YOUR_API_KEY"</span>')
                                        .replace(/(https:\/\/cyberguard.api\/v1\/analyze)/g, '<span class="text-blue-400">$1</span>')
                                        .replace(/("language"|"code"|language|code):/g, '<span class="text-cyber-orange">$1:</span>')
                                        .replace(/(const|import|require|async|await|try|catch|if|else|print|console\.log)/g, '<span class="text-purple-400">$1</span>')
                                }}></code>
                            </pre>
                        </div>
                    </div>
                </div>
            </div>

            {/* IDE Integrations Banner */}
            <div className="bg-gradient-to-r from-cyber-orange/5 to-transparent border border-cyber-orange/20 rounded-xl p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-black border border-cyber-orange/30 flex items-center justify-center">
                        <Layers className="w-5 h-5 text-cyber-orange" />
                    </div>
                    <div>
                        <h4 className="text-xs font-mono font-bold text-white uppercase tracking-widest mb-1">Official IDE Extensions</h4>
                        <p className="text-[10px] font-mono text-gray-500">Scan code natively in VS Code, JetBrains, or Visual Studio using your API key.</p>
                    </div>
                </div>
                <button
                    onClick={() => window.dispatchEvent(new CustomEvent('switchTab', { detail: 'extension' }))}
                    className="text-[10px] font-mono font-bold text-cyber-orange hover:text-black border border-cyber-orange hover:bg-cyber-orange px-4 py-2 rounded-lg transition-all uppercase tracking-widest"
                >
                    View Extensions
                </button>
            </div>

        </motion.div >
    );
};

export default ApiTab;
