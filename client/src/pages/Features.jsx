import React from 'react';
import GlassCard from '../components/ui/GlassCard';
import { Shield, Zap, Lock, Code, Terminal, Globe, Cpu, Server, Database } from 'lucide-react';

const Features = () => {
    return (
        <div className="pt-24 pb-20 container mx-auto px-6 relative z-10">
            {/* Hero */}
            <div className="text-center mb-24">
                <h1 className="text-5xl md:text-7xl font-bold mb-6">
                    Total <span className="text-cyber-orange">Dominance</span>
                </h1>
                <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                    CyberGuard isn't just a scanner. It's a comprehensive offensive security platform that reverse-engineers your codebase to find vulnerabilities that others miss.
                </p>
            </div>

            {/* Core Engines */}
            <div className="grid md:grid-cols-2 gap-12 mb-32">
                <GlassCard className="p-10 border-cyber-orange/30">
                    <Cpu className="w-16 h-16 text-cyber-orange mb-6" />
                    <h3 className="text-3xl font-bold mb-4">AST + AI Analysis</h3>
                    <p className="text-gray-400 leading-relaxed mb-6">
                        Legacy scanners use Regex. We parse the Abstract Syntax Tree (AST) of your code to understand execution flow, combined with Gemini Pro's semantic understanding. This allows us to trace tainted data from user input to database execution, catching complex Injection and IDOR vulnerabilities.
                    </p>
                    <div className="font-mono text-xs text-cyber-orange p-4 bg-black/40 rounded border border-cyber-orange/20">
                        {`> ANALYZE_FLOW(source: "req.body.id", sink: "db.query")\n> DETECTED: SQL_INJECTION_VULNERABILITY`}
                    </div>
                </GlassCard>

                <GlassCard className="p-10 border-cyber-green/30">
                    <Server className="w-16 h-16 text-cyber-green mb-6" />
                    <h3 className="text-3xl font-bold mb-4">Auto-Patch Engine</h3>
                    <p className="text-gray-400 leading-relaxed mb-6">
                        Finding bugs is easy. Fixing them is hard. CyberGuard generates context-aware code patches that respect your linting rules and framework patterns. We can open a Pull Request directly to your repository with the fix applied.
                    </p>
                    <div className="font-mono text-xs text-cyber-green p-4 bg-black/40 rounded border border-cyber-green/20">
                        {`> GENERATING_FIX...\n> PATCH_APPLIED: "const query = 'SELECT * FROM users WHERE id = $1', [id]"`}
                    </div>
                </GlassCard>
            </div>

            {/* Feature Grid */}
            <h2 className="text-4xl font-bold mb-12 text-center">Standard Issue Capability</h2>
            <div className="grid md:grid-cols-3 gap-8 mb-20">
                <FeatureCard
                    icon={<Shield />}
                    title="Secret Scanning"
                    desc="Detects 200+ types of API keys, JWTs, and private keys. We verify if they are active before alerting you."
                />
                <FeatureCard
                    icon={<Zap />}
                    title="CI/CD Integration"
                    desc="Blocks builds if critical vulnerabilities are found. Works with GitHub Actions, GitLab CI, and Jenkins."
                />
                <FeatureCard
                    icon={<Lock />}
                    title="Compliance Logs"
                    desc="Automatically generates audit trails for SOC2, HIPAA, and ISO27001 certification requirements."
                />
                <FeatureCard
                    icon={<Terminal />}
                    title="CLI Access"
                    desc="Developers love terminals. Use 'cg-cli' to scan local files before you commit. 'cg scan . --fix'"
                />
                <FeatureCard
                    icon={<Database />}
                    title="Dependency Audit"
                    desc="Checks package.json / requirements.txt against the NVD database for known CVEs in your supply chain."
                />
                <FeatureCard
                    icon={<Globe />}
                    title="API Security"
                    desc="Scans OpenAPI/Swagger definitions for broken authentication, mass assignment, and data exposure."
                />
            </div>

            {/* Roadmap */}
            <div className="border border-white/10 rounded-2xl p-8 bg-white/5">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                    <Activity className="text-cyber-orange" /> Roadmap: Coming Q3 2026
                </h2>
                <div className="grid md:grid-cols-4 gap-4 text-sm text-gray-400 font-mono">
                    <div className="p-4 bg-black/40 rounded">Container Scanning</div>
                    <div className="p-4 bg-black/40 rounded">Kubernetes Config Audit</div>
                    <div className="p-4 bg-black/40 rounded">Automated Pentesting</div>
                    <div className="p-4 bg-black/40 rounded">IDE Extension</div>
                </div>
            </div>
        </div>
    );
};

const FeatureCard = ({ icon, title, desc }) => (
    <GlassCard className="hover:bg-white/10 transition-colors">
        <div className="text-cyber-orange mb-4 w-8 h-8">{icon}</div>
        <h3 className="text-xl font-bold mb-2">{title}</h3>
        <p className="text-gray-400 text-sm">{desc}</p>
    </GlassCard>
);

// Helper Icon
const Activity = ({ className }) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
)

export default Features;
