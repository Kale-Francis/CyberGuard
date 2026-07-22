import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Shield, Zap, Lock, Code, Check, X, Terminal, Cpu, GitPullRequest, AlertTriangle, ArrowRight, Play, Loader } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';

// ── Demo Snippets ────────────────────────────────────────────────────────────
const DEMO_SNIPPETS = [
    {
        label: 'Auth Handler',
        code: `// User login handler
const login = async (user, pass) => {
  const query = \`SELECT * FROM users 
    WHERE email = '\${user}' 
    AND password = '\${pass}'\`;
  return db.query(query);
};`
    },
    {
        label: 'Payment Route',
        code: `// Stripe webhook handler
app.post('/webhook', (req, res) => {
  const event = req.body;
  // No signature verification!
  if (event.type === 'payment_intent.succeeded') {
    fulfillOrder(event.data.object);
  }
  res.json({ received: true });
});`
    },
    {
        label: 'Config File',
        code: `// App config
const config = {
  jwtSecret: "my_super_secret_key_123",
  dbPassword: "admin123",
  stripeKey: "sk_live_abc123xyz"
};`
    }
];

// ── Interactive Demo ─────────────────────────────────────────────────────────
const LiveDemo = () => {
    const [activeSnippet, setActiveSnippet] = useState(0);
    const [customCode, setCustomCode] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isCustom, setIsCustom] = useState(false);

    const runDemo = async () => {
        const code = isCustom ? customCode : DEMO_SNIPPETS[activeSnippet].code;
        if (!code.trim()) return;
        setLoading(true);
        setResult(null);

        try {
            const BASE_URL = import.meta.env.PROD ? '' : 'http://localhost:3000';
            const { data } = await axios.post(`${BASE_URL}/api/scan/demo`, { code });
            setResult(data);
        } catch (e) {
            console.error('Demo scan failed:', e);
            const errorMsg = e.response?.data?.error || 'Analysis failed. API may be overloaded.';
            setResult({
                findings: [{
                    level: 'PASS',
                    type: 'SCAN_FAILED',
                    line: null,
                    file: null,
                    fix: errorMsg
                }]
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex gap-2 mb-4 flex-wrap">
                {DEMO_SNIPPETS.map((s, i) => (
                    <button
                        key={i}
                        onClick={() => { setActiveSnippet(i); setIsCustom(false); setResult(null); }}
                        className={`px-3 py-1.5 text-xs font-mono rounded border transition-all ${!isCustom && activeSnippet === i ? 'bg-cyber-orange text-black border-cyber-orange' : 'border-white/10 text-gray-400 hover:border-white/30 hover:text-white'}`}
                    >
                        {s.label}
                    </button>
                ))}
                <button
                    onClick={() => { setIsCustom(true); setResult(null); }}
                    className={`px-3 py-1.5 text-xs font-mono rounded border transition-all ${isCustom ? 'bg-cyber-orange text-black border-cyber-orange' : 'border-white/10 text-gray-400 hover:border-white/30 hover:text-white'}`}
                >
                    ✏️ Paste Your Own
                </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-black/60 border border-white/10 rounded-xl p-4 font-mono text-sm min-h-[220px]">
                    <div className="text-gray-500 text-xs mb-3 tracking-widest uppercase">INPUT</div>
                    {isCustom ? (
                        <textarea
                            value={customCode}
                            onChange={e => setCustomCode(e.target.value)}
                            placeholder="Paste your code here..."
                            className="w-full h-[170px] bg-transparent text-gray-300 text-xs font-mono outline-none resize-none placeholder-gray-600"
                        />
                    ) : (
                        <pre className="text-gray-300 text-xs whitespace-pre-wrap leading-relaxed">{DEMO_SNIPPETS[activeSnippet].code}</pre>
                    )}
                </div>

                <div className="bg-black/60 border border-white/10 rounded-xl p-4 font-mono text-sm min-h-[220px]">
                    <div className="text-gray-500 text-xs mb-3 tracking-widest uppercase">ANALYSIS RESULT</div>
                    {loading && (
                        <div className="flex items-center gap-2 text-cyber-orange text-xs">
                            <Loader className="w-4 h-4 animate-spin" />
                            Running AST analysis & semantic checks...
                        </div>
                    )}
                    {!loading && !result && (
                        <p className="text-gray-600 text-xs">Hit Scan to see results →</p>
                    )}
                    {result && !loading && (
                        <div className="space-y-3">
                            {result.findings.map((f, i) => (
                                <div key={i} className={`rounded-lg p-3 border text-xs ${f.level === 'CRITICAL' ? 'border-red-500/30 bg-red-500/5' : f.level === 'HIGH' ? 'border-orange-500/30 bg-orange-500/5' : 'border-green-500/30 bg-green-500/5'}`}>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className={`font-bold tracking-widest ${f.level === 'CRITICAL' ? 'text-red-400' : f.level === 'HIGH' ? 'text-orange-400' : 'text-green-400'}`}>[{f.level}]</span>
                                        <span className="text-white font-bold">{f.type}</span>
                                    </div>
                                    {f.line && <p className="text-gray-500 mb-1">Line {f.line} · {f.file}</p>}
                                    <p className="text-gray-300 font-sans">{f.fix}</p>
                                </div>
                            ))}
                            {result.findings.some(f => f.level !== 'PASS') && (
                                <Link to="/signup" className="block text-center text-xs font-mono text-cyber-orange hover:text-white transition-colors mt-2">
                                    Get the full report + auto-fix PR →
                                </Link>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-4 flex justify-center">
                <button
                    onClick={runDemo}
                    disabled={loading || (isCustom && !customCode.trim())}
                    className="flex items-center gap-2 px-8 py-3 bg-cyber-orange text-black font-bold text-sm rounded hover:bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                    {loading ? 'Scanning...' : 'Run Scan'}
                </button>
            </div>
        </div>
    );
};

// ── Main Landing Page ────────────────────────────────────────────────────────
const Landing = () => {
    const { scrollY } = useScroll();
    const y1 = useTransform(scrollY, [0, 500], [0, 200]);
    const y2 = useTransform(scrollY, [0, 500], [0, -150]);

    return (
        <div className="relative overflow-hidden w-full">

            {/* ── HERO: Lead with the Auto-Fix Differentiator ── */}
            <section className="min-h-screen flex flex-col items-center justify-center relative px-6 pt-20">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1 }}
                    className="text-center z-10 max-w-5xl"
                >
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="inline-flex items-center gap-2 px-4 py-2 border border-cyber-orange/30 rounded-full bg-cyber-orange/10 mb-8 backdrop-blur-md"
                    >
                        <span className="w-2 h-2 bg-cyber-orange rounded-full animate-pulse"></span>
                        <span className="text-cyber-orange font-mono text-sm tracking-[0.2em]">EARLY ACCESS OPEN</span>
                    </motion.div>

                    <h1 className="text-6xl md:text-8xl font-bold mb-6 tracking-tighter leading-none text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/10">
                        We don't just<br />find bugs. <span className="text-cyber-orange">We fix them.</span>
                    </h1>

                    <p className="text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto mb-8 font-light leading-relaxed">
                        Stop receiving vulnerability reports you don't have time to action. <span className="text-white font-normal">CyberGuard</span> uses AST-level analysis and semantic vulnerability detection — then
                        {' '}<strong className="text-white">opens a PR with the fix automatically.</strong>
                    </p>

                    {/* Before/After Comparison */}
                    <div className="flex flex-col md:flex-row gap-4 justify-center items-center mb-10 text-sm font-mono">
                        <div className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
                            <AlertTriangle className="w-4 h-4" />
                            Other tools: "You have 47 vulnerabilities."
                        </div>
                        <ArrowRight className="w-5 h-5 text-gray-600 rotate-90 md:rotate-0" />
                        <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400">
                            <GitPullRequest className="w-4 h-4" />
                            CyberGuard: "PR #47 merged. All fixed."
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row justify-center gap-4">
                        <Link to="/signup" className="group relative px-10 py-5 bg-cyber-orange text-black font-bold text-xl rounded-none hover:bg-white transition-all duration-500 overflow-hidden">
                            <span className="relative z-10 block group-hover:-translate-y-1 transition-transform">START SCANNING FREE</span>
                            <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
                        </Link>
                        <a href="#demo" className="px-10 py-5 border border-white/20 text-white font-bold text-xl hover:bg-white/5 transition-all">
                            SEE IT IN ACTION ↓
                        </a>
                    </div>
                </motion.div>

                {/* Ambient Glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyber-orange/20 rounded-full blur-[120px] -z-10 animate-pulse-slow"></div>
            </section>

            {/* ── PROBLEM STATEMENT ── */}
            <section className="py-32 relative z-10">
                <div className="container mx-auto px-6 grid md:grid-cols-2 gap-20 items-center">
                    <motion.div style={{ y: y1 }} className="space-y-8">
                        <div className="inline-block px-3 py-1 border border-red-500/30 rounded-full bg-red-500/10 mb-4 backdrop-blur-md">
                            <span className="text-red-500 font-mono text-xs tracking-widest">THE REAL PROBLEM</span>
                        </div>
                        <h2 className="text-5xl md:text-6xl font-bold leading-tight">
                            Reports pile up.<br />
                            <span className="text-cyber-green">Fixes don't.</span>
                        </h2>
                        <div className="space-y-6 text-xl text-gray-400 font-light leading-relaxed">
                            <p>
                                Most devs already know security matters. The bottleneck isn't awareness — it's remediation. A 47-item vulnerability report doesn't fix itself.
                            </p>
                            <p>
                                <strong className="text-white">CyberGuard uses semantic vulnerability detection</strong> to understand your code's logic, not just its syntax — then generates context-aware fixes and opens a PR. You review and merge.
                            </p>
                        </div>
                    </motion.div>
                    <motion.div style={{ y: y2 }}>
                        <GlassCard className="border-cyber-green/30 bg-cyber-green/5 relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/80 pointer-events-none"></div>
                            <div className="font-mono text-sm text-cyber-green mb-4"> &gt; AUTOFIX_ENGINE_LOG</div>
                            <div className="space-y-2">
                                <code className="text-gray-500 block">$ running AST parse on /auth/handler.js...</code>
                                <code className="text-gray-300 block">$ semantic analysis: logic flow traced</code>
                                <code className="text-cyber-orange block animate-pulse">! SQL_INJECTION detected at line 12</code>
                                <div className="pl-4 border-l border-red-500/30 my-2">
                                    <code className="text-gray-500 block text-xs">// Vulnerable:</code>
                                    <code className="text-red-400 block text-xs">{`WHERE email = '\${email}'`}</code>
                                </div>
                                <code className="text-cyber-green block">&gt; GENERATING_FIX... opening PR #83</code>
                                <div className="pl-4 border-l border-cyber-green/30 my-2">
                                    <code className="text-gray-500 block text-xs">// CyberGuard Fix:</code>
                                    <code className="text-green-400 block text-xs">WHERE email = $1  // parameterized ✓</code>
                                </div>
                                <code className="text-white block">$ PR merged by team. Vulnerability closed.</code>
                            </div>
                        </GlassCard>
                    </motion.div>
                </div>
            </section>

            {/* ── LIVE DEMO ── */}
            <section id="demo" className="py-32 relative z-10 bg-white/[0.02] border-y border-white/5">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-16">
                        <div className="inline-block px-3 py-1 border border-cyber-orange/30 rounded-full bg-cyber-orange/10 mb-4">
                            <span className="text-cyber-orange font-mono text-xs tracking-widest">LIVE DEMO — NO SIGNUP REQUIRED</span>
                        </div>
                        <h2 className="text-4xl font-bold mb-4">Paste code. See vulnerabilities.<br />Get the fix.</h2>
                        <p className="text-gray-400 max-w-xl mx-auto">
                            Try a sample or paste your own snippet. This is a preview — full scans run AST analysis across your entire repository.
                        </p>
                    </div>
                    <LiveDemo />
                </div>
            </section>

            {/* ── FEATURES GRID ── */}
            <section id="features" className="py-32 relative z-10">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl font-bold mb-4">Total Security Automation</h2>
                        <div className="h-1 w-20 bg-cyber-orange mx-auto mb-6"></div>
                        <p className="text-gray-400 max-w-2xl mx-auto">
                            From AST-level static analysis to semantic vulnerability detection — built for developer workflows, not security auditors.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <FeatureTile
                            icon={<GitPullRequest className="w-10 h-10 text-cyber-orange" />}
                            title="Auto-Fix Engine"
                            desc="Don't just get a report. Get a PR. Context-aware remediation that understands your code's logic — not just its syntax."
                            highlight
                        />
                        <FeatureTile
                            icon={<Code className="w-10 h-10 text-blue-400" />}
                            title="AST-Level Scanning"
                            desc="We parse your Abstract Syntax Tree to detect complex vulnerabilities — SQL injection, broken auth logic, and race conditions — that regex misses."
                        />
                        <FeatureTile
                            icon={<Zap className="w-10 h-10 text-purple-400" />}
                            title="Semantic Analysis"
                            desc="Models fine-tuned on real CVE data. We understand the intent of your code, not just its structure."
                        />
                        <FeatureTile
                            icon={<Shield className="w-10 h-10 text-cyber-green" />}
                            title="Deep Repo Scanning"
                            desc="Integrates with GitHub to scan every PR and commit. Full traversal — file-by-file, folder-by-folder — nothing slips through."
                        />
                        <FeatureTile
                            icon={<Lock className="w-10 h-10 text-blue-400" />}
                            title="Secret Detection"
                            desc="Instantly flag and rotate leaked API keys, JWT secrets, and credentials before they can be exploited."
                        />
                        <FeatureTile
                            icon={<Terminal className="w-10 h-10 text-red-500" />}
                            title="CLI First"
                            desc="Run 'cg scan' before you push. Shift security left, not after production deployment."
                        />
                    </div>
                </div>
            </section>



            {/* ── PRICING COMPARISON ── */}
            <section className="py-32 relative z-10">
                <div className="container mx-auto px-6">
                    <h2 className="text-5xl font-bold text-center mb-20 text-transparent bg-clip-text bg-gradient-to-r from-gray-200 to-gray-500">
                        Clearance Levels
                    </h2>

                    <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {/* OPERATIVE Tier */}
                        <GlassCard className="border-cyber-gray/50 opacity-80 hover:opacity-100 transition-opacity">
                            <h3 className="text-2xl font-mono text-gray-500 mb-2">OPERATIVE</h3>
                            <div className="text-5xl font-bold mb-8">$0</div>
                            <ul className="space-y-4 mb-10 text-gray-400 font-mono text-sm">
                                <li className="flex gap-3 text-white"><Check className="w-4 h-4 text-cyber-orange" /> 3 Public Scans/mo</li>
                                <li className="flex gap-3"><Check className="w-4 h-4 text-gray-600" /> AST-Level Report</li>
                                <li className="flex gap-3"><Check className="w-4 h-4 text-gray-600" /> Community Support</li>
                                <li className="flex gap-3 text-red-500/50"><X className="w-4 h-4" /> No API Access</li>
                            </ul>
                            <Link to="/signup" className="block w-full text-center py-4 border border-cyber-gray hover:bg-white hover:text-black transition-colors font-bold">
                                INITIATE
                            </Link>
                        </GlassCard>

                        {/* VIBECODER Tier */}
                        <GlassCard className="border-cyber-orange relative transform scale-105 shadow-[0_0_50px_rgba(255,87,34,0.15)]">
                            <div className="absolute top-0 right-0 bg-cyber-orange text-black px-4 py-1 text-xs font-bold tracking-widest">MOST POPULAR</div>
                            <h3 className="text-2xl font-mono text-cyber-orange mb-2">VIBECODER</h3>
                            <div className="text-5xl font-bold mb-8">$24.99<span className="text-lg text-gray-500">/mo</span></div>
                            <ul className="space-y-4 mb-10 text-white font-mono text-sm">
                                <li className="flex gap-3"><Check className="w-4 h-4 text-cyber-orange" /> Unlimited Scans</li>
                                <li className="flex gap-3 font-bold"><GitPullRequest className="w-4 h-4 text-cyber-orange" /> Auto-Fix PRs ← the differentiator</li>
                                <li className="flex gap-3"><Check className="w-4 h-4 text-cyber-orange" /> Private Repos</li>
                                <li className="flex gap-3"><Check className="w-4 h-4 text-cyber-orange" /> Priority Queue</li>
                            </ul>
                            <Link to="/pricing" className="block w-full text-center py-4 bg-cyber-orange text-black font-bold hover:bg-white transition-colors">
                                UPGRADE
                            </Link>
                        </GlassCard>

                        {/* COMMANDER Tier */}
                        <GlassCard className="border-cyber-green/50">
                            <h3 className="text-2xl font-mono text-cyber-green mb-2">COMMANDER</h3>
                            <div className="text-5xl font-bold mb-8">$99<span className="text-lg text-gray-500">/mo</span></div>
                            <ul className="space-y-4 mb-10 text-gray-400 font-mono text-sm">
                                <li className="flex gap-3"><Check className="w-4 h-4 text-cyber-green" /> All Vibecoder Features</li>
                                <li className="flex gap-3"><Check className="w-4 h-4 text-cyber-green" /> Compliance Reports</li>
                                <li className="flex gap-3"><Check className="w-4 h-4 text-cyber-green" /> SSO / SAML</li>
                                <li className="flex gap-3"><Check className="w-4 h-4 text-cyber-green" /> Unlimited API Priority</li>
                            </ul>
                            <Link to="/pricing" className="block w-full text-center py-4 border border-cyber-green text-cyber-green hover:bg-cyber-green hover:text-black transition-colors font-bold">
                                CONTACT SALES
                            </Link>
                        </GlassCard>
                    </div>
                </div>
            </section>

            {/* ── FINAL CTA ── */}
            <section className="py-40 relative overflow-hidden text-center z-10">
                <h2 className="text-6xl md:text-9xl font-bold opacity-10 tracking-widest absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full">
                    SECURE NOW
                </h2>
                <div className="relative z-10 container mx-auto px-6">
                    <h2 className="text-4xl md:text-5xl font-bold mb-6 max-w-3xl mx-auto">
                        The PR is already written.<br /><span className="text-cyber-orange">Just review and merge.</span>
                    </h2>
                    <p className="text-xl text-gray-400 mb-10 max-w-xl mx-auto">
                        Start free. No credit card. No security consultant. Just clean, secure code.
                    </p>
                    <Link to="/signup" className="inline-block px-16 py-6 border-2 border-white text-white font-bold text-2xl hover:bg-white hover:text-black transition-all duration-300">
                        EXECUTE PROTOCOL
                    </Link>
                    <p className="mt-8 text-sm text-gray-500 font-mono">NO CREDIT CARD REQUIRED • FREE TIER AVAILABLE</p>
                </div>
            </section>
        </div>
    );
};

const FeatureTile = ({ icon, title, desc, highlight }) => (
    <GlassCard className={`h-full flex flex-col items-start gap-4 hover:bg-white/10 transition-colors cursor-crosshair ${highlight ? 'border-cyber-orange/30 bg-cyber-orange/5' : ''}`}>
        <div className={`p-3 rounded-lg mb-2 ${highlight ? 'bg-cyber-orange/10' : 'bg-white/5'}`}>{icon}</div>
        <h3 className={`text-2xl font-bold ${highlight ? 'text-cyber-orange' : ''}`}>{title}</h3>
        <p className="text-gray-400 leading-relaxed font-light">{desc}</p>
        {highlight && <span className="text-xs font-mono text-cyber-orange/70 uppercase tracking-widest mt-auto">Core Differentiator ★</span>}
    </GlassCard>
);

export default Landing;
