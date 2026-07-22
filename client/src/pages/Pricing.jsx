import React from 'react';
import { Check, X, Shield, Globe, Zap } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import { motion } from 'framer-motion';

const Pricing = () => {
    const initiatePayment = (amount) => {
        alert(`Initializing Paystack transaction for $${amount}... (Mock)`);
    };

    return (
        <div className="container mx-auto px-6 py-20 relative z-10">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-20"
            >
                <h2 className="text-5xl md:text-7xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-500">
                    Global Clearance
                </h2>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto font-light">
                    Select your operational tier. Upgrade anytime as your threat model evolves.
                </p>
            </motion.div>

            <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto mb-20">
                {/* OPERATIVE Tier */}
                <GlassCard className="border-cyber-gray/30 flex flex-col">
                    <div className="mb-8">
                        <h3 className="text-lg font-mono text-gray-500 mb-2">OPERATIVE</h3>
                        <div className="text-6xl font-bold text-white">$0</div>
                    </div>
                    <ul className="space-y-4 mb-8 text-gray-400 font-mono text-sm flex-grow">
                        <FeatureItem text="3 Full Repo Scans" highlight />
                        <FeatureItem text="100 Scan Credits (Granular)" highlight />
                        <FeatureItem text="Basic Vulnerability Report" />
                        <FeatureItem text="Community Support" />
                        <FeatureItem text="No API Access" color="text-red-500/50" />
                    </ul>
                    <button className="w-full py-4 border border-cyber-gray text-gray-400 hover:text-white hover:border-white transition-all font-bold tracking-widest text-sm">
                        CURRENT TIER
                    </button>
                </GlassCard>

                {/* VIBECODER Tier */}
                <GlassCard className="border-cyber-orange relative transform lg:-translate-y-4 flex flex-col bg-cyber-orange/5">
                    <div className="absolute top-0 right-0 bg-cyber-orange text-black px-3 py-1 text-xs font-bold tracking-widest">RECOMMENDED</div>
                    <div className="mb-8">
                        <h3 className="text-lg font-mono text-cyber-orange mb-2">VIBECODER</h3>
                        <div className="text-6xl font-bold text-white">$24.99<span className="text-lg text-gray-500 font-normal">/mo</span></div>
                    </div>
                    <ul className="space-y-4 mb-8 text-white font-mono text-sm flex-grow">
                        <FeatureItem text="Unlimited Full Scans" highlight />
                        <FeatureItem text="500 Scan Credits (Granular)" highlight />
                        <FeatureItem text="Auto-Fix Patches" highlight />
                        <FeatureItem text="Private Repo Support" highlight />
                        <FeatureItem text="Priority Queue" />
                    </ul>
                    <button
                        onClick={() => initiatePayment(24.99)}
                        className="w-full py-4 bg-cyber-orange text-black font-bold tracking-widest text-sm hover:bg-white transition-colors shadow-[0_0_20px_rgba(255,87,34,0.3)]"
                    >
                        UPGRADE ACCESS
                    </button>
                </GlassCard>

                {/* COMMANDER Tier */}
                <GlassCard className="border-cyber-green/50 flex flex-col">
                    <div className="mb-8">
                        <h3 className="text-lg font-mono text-cyber-green mb-2">COMMANDER</h3>
                        <div className="text-6xl font-bold text-white">$99<span className="text-lg text-gray-500 font-normal">/mo</span></div>
                    </div>
                    <ul className="space-y-4 mb-8 text-gray-400 font-mono text-sm flex-grow">
                        <FeatureItem text="Everything in Vibecoder" color="text-cyber-green" />
                        <FeatureItem text="5000 Scan Credits (Weekly)" color="text-cyber-green" />
                        <FeatureItem text="Team Management" color="text-cyber-green" />
                        <FeatureItem text="Compliance Reports (SOC2)" color="text-cyber-green" />
                        <FeatureItem text="Dedicated Agent" color="text-cyber-green" />
                    </ul>
                    <button
                        onClick={() => initiatePayment(99)}
                        className="w-full py-4 border border-cyber-green text-cyber-green hover:bg-cyber-green hover:text-black transition-colors font-bold tracking-widest text-sm"
                    >
                        CONTACT SALES
                    </button>
                </GlassCard>
            </div>

            {/* Comparison Matrix */}
            <div className="max-w-5xl mx-auto">
                <h3 className="text-3xl font-bold mb-10 text-center">Protocol Comparison</h3>
                <GlassCard className="overflow-hidden p-0">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-800 text-gray-500 text-sm font-mono">
                                <th className="p-6 font-normal">FEATURE</th>
                                <th className="p-6 font-normal text-center">OPERATIVE</th>
                                <th className="p-6 font-normal text-center text-cyber-orange">VIBECODER</th>
                                <th className="p-6 font-normal text-center text-cyber-green">COMMANDER</th>
                            </tr>
                        </thead>
                        <tbody className="text-gray-300">
                            <TableRow feature="Public Repo Scans" tier1="3/mo" tier2="Unlimited" tier3="Unlimited" />
                            <TableRow feature="Private Repo Scans" tier1="-" tier2="Unlimited" tier3="Unlimited" />
                            <TableRow feature="Scan Credits (Granular)" tier1="100" tier2="500" tier3="5000" />
                            <TableRow feature="AI Auto-Fix" tier1="-" tier2={<Check className="w-5 h-5 mx-auto text-cyber-orange" />} tier3={<Check className="w-5 h-5 mx-auto text-cyber-green" />} />
                            <TableRow feature="Data Retention" tier1="7 Days" tier2="90 Days" tier3="Forever" />
                            <TableRow feature="API Usage" tier1="-" tier2="500 Calls/mo" tier3="Unlimited" />
                            <TableRow feature="SSO / SAML" tier1="-" tier2="-" tier3={<Check className="w-5 h-5 mx-auto text-cyber-green" />} />
                        </tbody>
                    </table>
                </GlassCard>
            </div>
        </div>
    );
};

const FeatureItem = ({ text, highlight = false, color = "text-white" }) => (
    <li className={`flex gap-3 ${highlight ? 'text-white' : ''} ${color.includes('text-cyber-green') ? 'text-gray-300' : ''}`}>
        <Check className={`w-4 h-4 ${highlight ? 'text-cyber-orange' : (color === 'text-white' ? 'text-gray-600' : color)}`} />
        {text}
    </li>
);

const TableRow = ({ feature, tier1, tier2, tier3 }) => (
    <tr className="border-b border-gray-800 hover:bg-white/5 transition-colors">
        <td className="p-6 font-medium">{feature}</td>
        <td className="p-6 text-center text-gray-500 font-mono">{tier1}</td>
        <td className="p-6 text-center font-bold text-white font-mono">{tier2}</td>
        <td className="p-6 text-center text-white font-mono">{tier3}</td>
    </tr>
);

export default Pricing;
