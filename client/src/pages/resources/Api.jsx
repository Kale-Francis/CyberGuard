import React from 'react';
import { useParams, Link } from 'react-router-dom';
import DocsLayout from '../../components/layout/DocsLayout';

const Api = () => {
    const { section } = useParams();

    const navLinks = [
        {
            title: 'Foundations',
            items: [
                { label: 'Introduction', path: '/docs' },
                { label: 'Architecture', path: '/docs/architecture' },
            ]
        },
        {
            title: 'API Reference',
            items: [
                { label: 'Overview', path: '/api-docs' },
                { label: 'Authentication', path: '/api-docs/auth' },
                { label: 'Analysis Endpoint', path: '/api-docs/analyze' },
                { label: 'Github Webhooks', path: '/api-docs/webhooks' },
            ]
        }
    ];

    const contentMap = {
        undefined: {
            title: "API Overview",
            body: (
                <div className="space-y-12">
                    <p className="text-gray-400 text-lg leading-relaxed">
                        The CyberGuard API allows programmatic access to our security engine. You can integrate real-time
                        vulnerability scanning directly into your custom tools, CMS, or application backends.
                    </p>
                    <div className="p-8 rounded-xl bg-black/40 border border-white/5 shadow-2xl">
                        <h4 className="text-xs font-mono font-bold text-cyber-orange mb-4 uppercase tracking-widest">Global Base URL</h4>
                        <code className="text-xl text-white font-bold break-all">https://api.cyberguard.ai/v1</code>
                    </div>

                    <h3 className="text-2xl font-bold text-white mt-12 underline decoration-cyber-orange decoration-4 underline-offset-8">Standard Rate Limits</h3>
                    <p className="text-gray-400">
                        To ensure platform stability, all API keys are subject to rate limiting based on your current tier:
                    </p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <li className="p-6 bg-white/5 border border-white/10 rounded-xl">
                            <h5 className="font-bold text-white mb-1">Standard Tier</h5>
                            <p className="text-xs text-gray-500 font-mono">1,000 requests / day</p>
                        </li>
                        <li className="p-6 bg-white/5 border border-white/10 rounded-xl">
                            <h5 className="font-bold text-white mb-1">Enterprise Tier</h5>
                            <p className="text-xs text-gray-500 font-mono">100,000 requests / day</p>
                        </li>
                    </ul>
                </div>
            )
        },
        'auth': {
            title: "Authentication",
            body: (
                <div className="space-y-8 text-gray-400">
                    <p className="text-lg">
                        All requests must be authenticated using an API key passed in the custom header block.
                        Requests made without a valid key or with a malformed header will return a <code>401 Unauthorized</code> status.
                    </p>

                    <h3 className="text-xl font-bold text-white mt-10">Header Structure</h3>
                    <div className="bg-black/80 rounded-xl p-8 border border-white/5 font-mono text-sm shadow-2xl space-y-4">
                        <div className="flex items-center justify-between border-b border-white/5 pb-4">
                            <span className="text-cyber-orange font-bold uppercase tracking-tighter">Header Name</span>
                            <span className="text-white">x-api-key</span>
                        </div>
                        <div className="flex items-center justify-between border-b border-white/5 pb-4">
                            <span className="text-cyber-orange font-bold uppercase tracking-tighter">Value Type</span>
                            <span className="text-white">String (Hex)</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-cyber-orange font-bold uppercase tracking-tighter">Example</span>
                            <span className="text-cyber-green italic">cg_live_f8e4...</span>
                        </div>
                    </div>

                    <h3 className="text-xl font-bold text-white mt-10">Key Management</h3>
                    <p>
                        Your API keys grant full access to your organization's analysis history.
                        <strong> Never commit keys to version control.</strong> We recommend using environment
                        variables or a secret management service like Vault or AWS Secrets Manager.
                    </p>
                    <Link to="/contact" className="inline-block px-6 py-2 border border-cyber-orange/30 text-cyber-orange rounded-full hover:bg-cyber-orange hover:text-black transition-all font-bold text-sm">
                        Request Key Rotation
                    </Link>
                </div>
            )
        },
        'analyze': {
            title: "Analysis Endpoint",
            body: (
                <div className="space-y-10 text-gray-400">
                    <div className="flex items-center gap-6">
                        <span className="px-4 py-1 bg-green-500 text-black font-black text-xs rounded">POST</span>
                        <code className="text-2xl text-white font-bold">/v1/analyze</code>
                    </div>

                    <p>
                        Submit code snippets for deep semantic and AI-driven vulnerability analysis.
                        The engine will return a detailed set of findings including severity, line numbers, and remediation patches.
                    </p>

                    <h3 className="text-xl font-bold text-white">Request Body (JSON)</h3>
                    <div className="border border-white/5 rounded-2xl overflow-hidden bg-white/5">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-white/10">
                                <tr>
                                    <th className="p-4">Key</th>
                                    <th className="p-4">Type</th>
                                    <th className="p-4">Required</th>
                                    <th className="p-4">Description</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 text-xs">
                                <tr>
                                    <td className="p-4 font-mono text-white">code</td>
                                    <td className="p-4 italic">string</td>
                                    <td className="p-4 text-green-500 font-bold">YES</td>
                                    <td className="p-4">The raw source code to analyze. Max 10MB.</td>
                                </tr>
                                <tr>
                                    <td className="p-4 font-mono text-white">language</td>
                                    <td className="p-4 italic">string</td>
                                    <td className="p-4 text-red-400">NO</td>
                                    <td className="p-4">Target language (js, py, go, rs). Defaults to auto-detect.</td>
                                </tr>
                                <tr>
                                    <td className="p-4 font-mono text-white">context</td>
                                    <td className="p-4 italic">object</td>
                                    <td className="p-4 text-red-400">NO</td>
                                    <td className="p-4">Metadata about the file environment.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <h3 className="text-xl font-bold text-white mt-12">Successful Response (200 OK)</h3>
                    <div className="bg-[#0a0a0a] p-8 rounded-2xl font-mono text-sm border border-white/5 shadow-2xl text-cyber-green overflow-x-auto">
                        <pre>
                            {`{
  "status": "success",
  "data": {
    "vulnerabilities": [
      {
        "id": "vuln_01",
        "severity": "critical",
        "title": "SQL Injection Pattern",
        "line": 157,
        "fix_available": true
      }
    ]
  }
}`}
                        </pre>
                    </div>
                </div>
            )
        },
        'webhooks': {
            title: "GitHub Webhooks",
            body: (
                <div className="space-y-8 text-gray-400">
                    <p className="text-lg leading-relaxed">
                        Integrate CyberGuard into your existing workflows by subscribing to our webhook events.
                        We can push scan results directly to your Slack, Discord, or custom internal endpoint.
                    </p>

                    <h3 className="text-xl font-bold text-white mt-10">Event Types</h3>
                    <div className="grid grid-cols-1 gap-4">
                        <div className="p-4 bg-white/5 border border-white/5 rounded-lg flex justify-between items-center">
                            <div>
                                <h4 className="font-bold text-white">scan.completed</h4>
                                <p className="text-xs text-gray-500">Triggered when a repository scan finishes successfully.</p>
                            </div>
                            <span className="text-xs font-mono text-cyber-orange">Webhook</span>
                        </div>
                        <div className="p-4 bg-white/5 border border-white/5 rounded-lg flex justify-between items-center">
                            <div>
                                <h4 className="font-bold text-white">threat.detected</h4>
                                <p className="text-xs text-gray-500">Triggered immediately when a high or critical vulnerability is found.</p>
                            </div>
                            <span className="text-xs font-mono text-cyber-orange">Webhook</span>
                        </div>
                    </div>

                    <h3 className="text-xl font-bold text-white mt-10">Payload Security</h3>
                    <p>
                        Each payload is signed with an <code>x-hub-signature-256</code> header using your webhook secret.
                        Always verify this signature to ensure the integrity of the request.
                    </p>
                </div>
            )
        }
    };

    const activeContent = contentMap[section] || contentMap[undefined];

    return (
        <DocsLayout title={activeContent.title} links={navLinks}>
            {activeContent.body}
        </DocsLayout>
    );
};

export default Api;
