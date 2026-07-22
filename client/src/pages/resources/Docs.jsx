import React from 'react';
import { useParams, Link } from 'react-router-dom';
import DocsLayout from '../../components/layout/DocsLayout';

const Docs = () => {
    const { section } = useParams();

    const navLinks = [
        {
            title: 'Foundations',
            items: [
                { label: 'Introduction', path: '/docs' },
                { label: 'Architecture', path: '/docs/architecture' },
                { label: 'Security Protocols', path: '/docs/security' },
            ]
        },
        {
            title: 'Integration',
            items: [
                { label: 'GitHub Setup', path: '/docs/github' },
                { label: 'CI/CD Pipeline', path: '/docs/cicd' },

            ]
        },
        {
            title: 'Resources',
            items: [
                { label: 'API Reference', path: '/api-docs' },
                { label: 'Technical Blog', path: '/blog' },
            ]
        }
    ];

    const contentMap = {
        undefined: {
            title: "Introduction to CyberGuard",
            body: (
                <div className="space-y-8">
                    <p className="text-lg leading-relaxed text-gray-400">
                        CyberGuard is an advanced AI-driven offensive security platform designed to automatically identify,
                        analyze, and fix vulnerabilities in modern codebases. We believe in "Shift Left" security—addressing
                        vulnerabilities at the moment they are written, rather than after they are deployed.
                    </p>

                    <h3 className="text-2xl font-bold text-white mt-10 underline decoration-cyber-orange decoration-4 underline-offset-8">The Core Mission</h3>
                    <p className="text-gray-400 leading-relaxed">
                        In an era of rapid deployment and AI-generated code, human review is no longer scalable. CyberGuard
                        acts as a 24/7 security operative, constantly probing your logic for weaknesses. Our mission is to
                        eradicate "vibe-coding" risks by providing technical certainty through AST analysis and LLM reasoning.
                    </p>

                    <h3 className="text-2xl font-bold text-white mt-10">Why CyberGuard?</h3>
                    <p className="text-gray-400">
                        Traditional static analysis (SAST) tools rely on regex patterns and signature matching.
                        While effective for simple bugs, they fail to catch complex logic flaws, injection vulnerabilities,
                        and hidden secrets. CyberGuard uses a hybrid approach:
                    </p>
                    <ul className="list-disc list-inside space-y-4 text-gray-500">
                        <li><strong className="text-white">AST Semantic Analysis</strong>: We build a tree of your code's logic, not just its text.</li>
                        <li><strong className="text-white">Generative AI Reasoning</strong>: Our engine "understands" the intent behind your functions.</li>
                        <li><strong className="text-white">Automated Remediation</strong>: We don't just find bugs; we generate verified patches to fix them.</li>
                    </ul>

                    <div className="p-8 rounded-xl bg-gradient-to-br from-cyber-orange/10 to-transparent border border-cyber-orange/20 mt-12">
                        <h4 className="text-cyber-orange font-bold mb-4 uppercase tracking-widest text-sm">PRO TIP</h4>
                        <p className="text-gray-400 leading-relaxed">
                            Starting with our GitHub integration is the fastest way to secure your entire organization.
                            Most users find their first critical vulnerability within 45 seconds of their first scan.
                            Linking your account takes less than a minute and requires no manual configuration.
                        </p>
                    </div>
                </div>
            )
        },
        'architecture': {
            title: "Scanner Engine Architecture",
            body: (
                <div className="space-y-10 text-gray-400">
                    <p className="text-lg">
                        The CyberGuard engine is a high-performance orchestration layer written in Rust and Node.js.
                        It follows a multi-stage pipeline to ensure maximum accuracy and zero false positives.
                    </p>

                    <h3 className="text-2xl font-bold text-white border-l-4 border-cyber-orange pl-6">1. Ingestion Layer</h3>
                    <p className="leading-relaxed">
                        Our workers pull repository data into sterile, ephemeral containers. We use shallow cloning
                        to minimize bandwidth and ensure your code never persists on disk beyond the scan duration.
                        The ingestion layer supports Git, SVN, and direct ZIP uploads.
                    </p>

                    <h3 className="text-2xl font-bold text-white border-l-4 border-cyber-orange pl-6">2. The Analysis Core</h3>
                    <p>
                        Our hybrid analysis core combines deterministic pattern matching with non-deterministic AI reasoning.
                        This allows us to catch both known CVEs and logical edge cases unique to your application.
                    </p>
                    <div className="bg-black/90 rounded-2xl p-10 border border-white/5 font-mono text-sm shadow-2xl overflow-x-auto text-cyber-green/90">
                        <pre>
                            {`[TOKENIZER] -> [LEXICAL ANALYSIS] -> [AST GENERATION]
                                  |
            ______________________|______________________
           |                                             |
    [PATTERN MATCHER]                       [AI REASONING ENGINE]
 (Regex/Rule Based)                     (LLM Contextual Analysis)
           |                                             |
           |_____________________________________________|
                                  |
                                  v
                        [VULNERABILITY GRAPH]
                                  |
                        [DEDUPLICATION ENGINE]
                                  |
                        [FINAL THREAT REPORT]`}
                        </pre>
                    </div>

                    <h3 className="text-2xl font-bold text-white border-l-4 border-cyber-orange pl-6">3. Verification Module</h3>
                    <p className="leading-relaxed">
                        Before a bug is reported, our system runs a "Simulated Exploit". We check if the identified vulnerability
                        is actually reachable in a standard execution flow. We analyze data flow from "Sinks" (vulnerable points)
                        back to "Sources" (user input) to verify exploitability. This is why our false-positive rate is significantly
                        lower than industry standards.
                    </p>
                </div>
            )
        },
        'security': {
            title: "Security & Data Protocols",
            body: (
                <div className="space-y-8 text-gray-400">
                    <p className="text-lg">
                        As a security tool, our own security is our top priority. We implement world-class protocols
                        to ensure your intellectual property remains private and protected at every stage.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-10">
                        <div className="p-6 bg-white/5 rounded-xl border border-white/10 hover:border-cyber-orange transition-colors">
                            <h4 className="text-white font-bold mb-3 text-lg">Encryption in Transit</h4>
                            <p className="text-sm leading-relaxed">All transmissions between your repository and our analysis engine are encrypted via TLS 1.3. We use Perfect Forward Secrecy to ensure historical data remains secure even if keys are compromised.</p>
                        </div>
                        <div className="p-6 bg-white/5 rounded-xl border border-white/10 hover:border-cyber-orange transition-colors">
                            <h4 className="text-white font-bold mb-3 text-lg">Encryption at Rest</h4>
                            <p className="text-sm leading-relaxed">Vulnerability metadata and scan history are stored using AES-256 encryption. We utilize hardware security modules (HSMs) for key management.</p>
                        </div>
                        <div className="p-6 bg-white/5 rounded-xl border border-white/10 hover:border-cyber-orange transition-colors">
                            <h4 className="text-white font-bold mb-3 text-lg">Ephemeral Sandboxing</h4>
                            <p className="text-sm leading-relaxed">Code is analyzed in isolated firecracker micro-VMs. These environments are strictly air-gapped from our main network and destroyed within milliseconds of scan completion.</p>
                        </div>
                        <div className="p-6 bg-white/5 rounded-xl border border-white/10 hover:border-cyber-orange transition-colors">
                            <h4 className="text-white font-bold mb-3 text-lg">SOC2 Compliance</h4>
                            <p className="text-sm leading-relaxed">Our entire cloud infrastructure is hosted in SOC2 Type II, ISO 27001, and HIPAA compliant data centers.</p>
                        </div>
                    </div>

                    <h3 className="text-2xl font-bold text-white mt-12 underline decoration-red-500 decoration-4 decoration-dotted underline-offset-8">The "Nuke" Protocol</h3>
                    <p className="leading-relaxed">
                        We offer a true "Right to be Forgotten". At any point, an organization administrator can trigger the
                        <strong> Nuke Protocol</strong>. This performs a cryptographic erasure of all scan history, user logs,
                        and repository mappings. Once confirmed, this action is irreversible and data is purged from all
                        active clusters and read-replicas within 10 seconds.
                    </p>
                </div>
            )
        },
        'github': {
            title: "GitHub Integration Guide",
            body: (
                <div className="space-y-8 text-gray-400">
                    <p className="text-lg">
                        CyberGuard integrates seamlessly with GitHub via OAuth and GitHub Apps. This allows us to
                        list your repositories and perform scans without ever seeing or storing your personal credentials.
                    </p>

                    <h3 className="text-2xl font-bold text-white mt-10">How to Connect</h3>
                    <ol className="list-decimal list-inside space-y-6 marker:text-cyber-orange marker:font-bold">
                        <li className="pl-2">
                            <strong className="text-white">Initialize Auth:</strong> Visit your <Link to="/dashboard" className="text-cyber-orange hover:underline">Dashboard</Link> and click the "Link GitHub Account" button in the Top Right.
                        </li>
                        <li className="pl-2">
                            <strong className="text-white">Organization Access:</strong> You will be redirected to GitHub to authorize the CyberGuard App. You can choose to authorize specific organizations or your personal profile.
                        </li>
                        <li className="pl-2">
                            <strong className="text-white">Repository Selection:</strong> Back in the Command Center, select the specific repositories you want to protect. We recommend enabling "Auto-Scan" for all active projects.
                        </li>
                        <li className="pl-2">
                            <strong className="text-white">First Scan:</strong> Click "Scan Now" on any repository to trigger your first system-wide security audit.
                        </li>
                    </ol>

                    <div className="bg-blue-500/10 border-l-4 border-blue-500 p-8 rounded-r-lg shadow-xl mt-12">
                        <h4 className="text-blue-400 font-bold mb-3 uppercase tracking-tighter">🔒 DATA MINIMALISM POLICY</h4>
                        <p className="text-sm leading-relaxed">
                            We only request <strong>Contents: Read</strong> and <strong>Metadata: Read</strong> permissions.
                            CyberGuard will never request write access to your code, nor will it ever attempt to push commits,
                            manage pull requests (unless auto-fix PRs are enabled), or delete repository data.
                        </p>
                    </div>
                </div>
            )
        },
        'cicd': {
            title: "CI/CD Pipeline Automation",
            body: (
                <div className="space-y-10 text-gray-400">
                    <p className="text-lg leading-relaxed">
                        True security happens at the gateway. Protect your production enviroment by integrating CyberGuard
                        directly into your deployment pipeline. Fail builds if critical vulnerabilities are detected
                        to prevent insecure code from ever reaching your users.
                    </p>

                    <h3 className="text-2xl font-bold text-white mt-12 mb-6">GitHub Actions Workflow</h3>
                    <p>Copy this YAML configuration into your `.github/workflows/security.yml` file.</p>
                    <div className="bg-[#050505] p-8 rounded-2xl font-mono text-sm border border-white/5 text-gray-300 shadow-2xl overflow-x-auto">
                        <pre>
                            {`name: CyberGuard Security Scan
on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  security-audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: CyberGuard Engine
        uses: cyberguard-ai/action@v2
        with:
          # Your API Key from dashboard.cyberguard.ai
          api-key: \${{ secrets.CYBERGUARD_KEY }}
          
          # Severity threshold to fail the build
          fail-on: 'high' # Options: low | medium | high | critical
          
          # Enable AI-generated fix suggestions
          provide-suggestions: true`}
                        </pre>
                    </div>

                    <h3 className="text-2xl font-bold text-white mt-12">The `.cyberguard` Config File</h3>
                    <p>
                        For granular control, add a `.cyberguard` JSON or YAML file to the root of your repository.
                        This allows you to silence specific warnings or exclude legacy directories.
                    </p>
                    <div className="p-6 bg-white/5 border border-white/10 rounded-xl font-mono text-cyber-green text-sm">
                        {`{
  "severity_threshold": "high",
  "exclude": [
    "**/tests/**",
    "**/node_modules/**",
    "legacy_module.js"
  ],
  "auto_fix": true,
  "notifications": {
    "slack_webhook": "https://hooks.slack.com/..."
  }
}`}
                    </div>
                </div>
            )
        },

    };

    const activeContent = contentMap[section] || contentMap[undefined];

    return (
        <DocsLayout title={activeContent.title} links={navLinks}>
            {activeContent.body}
        </DocsLayout>
    );
};

export default Docs;
