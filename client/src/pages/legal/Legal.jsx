import React from 'react';
import DocsLayout from '../../components/layout/DocsLayout';

const legalLinks = [
    {
        title: 'Legal Protocols',
        items: [
            { label: 'Privacy Policy', path: '/privacy' },
            { label: 'Terms of Service', path: '/terms' },
            { label: 'Security Policy', path: '/security' },
            { label: 'Data Processing', path: '/data' },
        ]
    }
];

export const Privacy = () => (
    <DocsLayout title="Privacy Policy" links={legalLinks}>
        <div className="space-y-8 text-gray-400">
            <p className="text-sm font-mono text-cyber-orange">TRANS-ID: PRIV-2026-03-15</p>
            <p className="text-lg leading-relaxed">
                CyberGuard (a product of Nexonic Industries) is committed to technical transparency.
                This policy outlines how we handle operational metadata while ensuring your source code
                remains your exclusive property.
            </p>

            <section className="space-y-4">
                <h3 className="text-xl font-bold text-white border-b border-white/5 pb-2">1. Binary Transparency & Source Code</h3>
                <p>
                    CyberGuard operates on a principle of <strong>Zero-Persistence</strong>. We do not store your source code.
                    All analysis is performed in ephemeral, air-gapped sandbox environments that are cryptographically
                    wiped immediately after the security report is transmitted to your encrypted dashboard.
                    We never use your code to train global LLM models unless you explicitly opt-in to our
                    "Community Intelligence" program.
                </p>
            </section>

            <section className="space-y-4">
                <h3 className="text-xl font-bold text-white border-b border-white/5 pb-2">2. Sensitive Data & Secret Scrambling</h3>
                <p>
                    If our scanner detects high-entropy strings (passwords, JWTs, API keys) as part of a scan result,
                    we implement <strong>one-way hashing</strong> for the secret itself in our logs. We only store
                    the location (file/line) and the type of leak. This allows us to alert you without actually
                    possessing the sensitive credential.
                </p>
            </section>

            <section className="space-y-4">
                <h3 className="text-xl font-bold text-white border-b border-white/5 pb-2">3. Operational Metadata</h3>
                <p>
                    We collect metadata including login timestamps, scan frequency, repository names, and success rates.
                    This data is used to aggregate global threat trends and improve our engine's deduplication logic.
                    All metadata is encrypted at rest using AES-256 GCM.
                </p>
            </section>
        </div>
    </DocsLayout>
);

export const Terms = () => (
    <DocsLayout title="Terms of Service" links={legalLinks}>
        <div className="space-y-8 text-gray-400">
            <p className="text-sm font-mono text-cyber-orange">TRANS-ID: TOS-2025-10-01</p>
            <p className="text-lg leading-relaxed">
                By accessing the CyberGuard Mainframe, you agree to abide by these offensive/defensive safety protocols.
            </p>

            <section className="space-y-4">
                <h3 className="text-xl font-bold text-white border-b border-white/5 pb-2">1. Scope of Authorization</h3>
                <p>
                    You are strictly prohibited from using CyberGuard to scan repositories for which you do not
                    have explicit legal authorization. CyberGuard is a tool for security professionals and
                    developers. Unauthorized scanning of third-party assets is considered a breach of these
                    terms and may result in a permanent hardware ID ban.
                </p>
            </section>

            <section className="space-y-4">
                <h3 className="text-xl font-bold text-white border-b border-white/5 pb-2">2. Liability & Warranties</h3>
                <p>
                    CyberGuard is provided "as is". While our engine is state-of-the-art, vulnerability
                    detection is inherently probabilistic. Nexonic Industries does not guarantee that
                    CyberGuard will find every possible threat. We are not liable for security breaches
                    occurring in production environments, even if the code was previously analyzed by our platform.
                </p>
            </section>

            <section className="space-y-4">
                <h3 className="text-xl font-bold text-white border-b border-white/5 pb-2">3. Subscription & Billing</h3>
                <p>
                    Pro and Enterprise tiers are billed monthly. Failure to maintain an active subscription
                    will result in the loss of historical scan data beyond the standard 7-day retention period
                    offered to free users.
                </p>
            </section>
        </div>
    </DocsLayout>
);

export const Security = () => (
    <DocsLayout title="Security Protocol" links={legalLinks}>
        <div className="space-y-8 text-gray-400">
            <p className="text-sm font-mono text-cyber-orange">TRANS-ID: SEC-GLOBAL-V1</p>

            <section className="space-y-4">
                <h3 className="text-xl font-bold text-white border-b border-white/5 pb-2">Responsible Disclosure</h3>
                <p>
                    If you identify a vulnerability within the CyberGuard platform itself, please exercise
                    responsible disclosure. Contact our security response team at
                    <code className="text-cyber-orange font-bold mx-2">cyguardassist@gmail.com</code>.
                    We offer a private bug bounty program for critical flaws in our engine core.
                </p>
            </section>

            <section className="space-y-4">
                <h3 className="text-xl font-bold text-white border-b border-white/5 pb-2">System Hardening</h3>
                <p>
                    Our platform is hosted on air-gapped infrastructure. All administrative access requires
                    Multi-Factor Authentication (MFA) and is logged via an immutable audit trail. We perform
                    weekly internal penetration tests on our own orchestration layer.
                </p>
            </section>

            <div className="p-8 rounded-xl bg-green-500/5 border border-green-500/20 mt-12">
                <h4 className="text-green-500 font-bold mb-2 uppercase tracking-widest text-xs">Security Verified</h4>
                <p className="text-sm">CyberGuard currently maintains compliance with SOC2 Type II and ISO 27001 standards.</p>
            </div>
        </div>
    </DocsLayout>
);

export const Data = () => (
    <DocsLayout title="Data Processing" links={legalLinks}>
        <div className="space-y-8 text-gray-400">
            <p className="text-sm font-mono text-cyber-orange">TRANS-ID: DPA-GDPR-CCPA</p>

            <section className="space-y-4">
                <h3 className="text-xl font-bold text-white border-b border-white/5 pb-2">Data Retention Policy</h3>
                <p>
                    Security reports and scan results are retained according to your service tier:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div className="p-4 bg-white/5 border border-white/5 rounded">
                        <span className="text-white font-bold block">Free Tier</span>
                        <span className="text-gray-500 text-xs">7 Days retention</span>
                    </div>
                    <div className="p-4 bg-white/5 border border-white/5 rounded">
                        <span className="text-white font-bold block">Pro Tier</span>
                        <span className="text-gray-500 text-xs">90 Days retention</span>
                    </div>
                    <div className="p-4 bg-white/5 border border-white/5 rounded">
                        <span className="text-white font-bold block">Enterprise Tier</span>
                        <span className="text-gray-500 text-xs">Unlimited / Audit logs included</span>
                    </div>
                </div>
            </section>

            <section className="space-y-4">
                <h3 className="text-xl font-bold text-white border-b border-white/5 pb-2">Cryptographic Deletion</h3>
                <p>
                    You may trigger a complete purge of your data at any time. When a deletion request
                    is received, we perform a 3-pass overwrite of the encryption keys associated with
                    your organization's data bucket, rendering the data unrecoverable even on physical media.
                </p>
            </section>
        </div>
    </DocsLayout>
);
