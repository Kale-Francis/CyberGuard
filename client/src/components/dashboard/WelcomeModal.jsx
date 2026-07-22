import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Check, Mail, Github, Zap, Terminal, X } from 'lucide-react';
import GlassCard from '../ui/GlassCard';

const WelcomeModal = ({ isOpen, onClose, userEmail }) => {
    if (!isOpen) return null;

    const steps = [
        { id: 1, title: 'IDENTITY_VERIFIED', icon: <Mail className="w-4 h-4" />, status: 'completed' },
        { id: 2, title: 'LINK_GITHUB_ACCOUNT', icon: <Github className="w-4 h-4" />, status: 'pending' },
        { id: 3, title: 'INITIATE_FIRST_SCAN', icon: <Zap className="w-4 h-4" />, status: 'pending' },
        { id: 4, title: 'EXPLORE_API_PROTOCOLS', icon: <Terminal className="w-4 h-4" />, status: 'pending' },
    ];

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-2xl"
            >
                <GlassCard className="border-cyber-orange/40 p-0 overflow-hidden bg-black shadow-[0_0_50px_rgba(255,87,34,0.15)]">
                    {/* Header Bar */}
                    <div className="bg-cyber-orange/10 border-b border-cyber-orange/20 p-4 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <Shield className="w-5 h-5 text-cyber-orange" />
                            <span className="font-mono text-sm font-bold text-cyber-orange tracking-widest uppercase">Clearance Level Initialization</span>
                        </div>
                        <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="p-8">
                        <div className="mb-8">
                            <h2 className="text-4xl font-black mb-2 tracking-tighter uppercase">Welcome, Operative</h2>
                            <p className="text-gray-400 font-light font-mono text-sm tracking-wide">
                                SUBJECT: <span className="text-white">{userEmail}</span> | STATUS: <span className="text-cyber-green">ACTIVE</span>
                            </p>
                        </div>

                        <div className="bg-white/5 border border-white/10 p-6 rounded mb-8">
                            <p className="text-gray-300 mb-6 leading-relaxed">
                                Your digital silhouette is now active in the CyberGuard mainframe. Follow these protocols to baseline your security environment.
                            </p>

                            <div className="space-y-4">
                                {steps.map((step) => (
                                    <div key={step.id} className="flex items-center justify-between group">
                                        <div className="flex items-center gap-4">
                                            <div className={`p-2 rounded border ${step.status === 'completed' ? 'bg-cyber-green/20 border-cyber-green text-cyber-green' : 'bg-white/5 border-white/10 text-gray-500'}`}>
                                                {step.icon}
                                            </div>
                                            <span className={`font-mono text-sm tracking-tighter ${step.status === 'completed' ? 'text-white' : 'text-gray-500'}`}>
                                                {step.title}
                                            </span>
                                        </div>
                                        {step.status === 'completed' ? (
                                            <Check className="w-5 h-5 text-cyber-green" />
                                        ) : (
                                            <div className="w-5 h-5 border-2 border-white/10 rounded-full group-hover:border-cyber-orange transition-colors"></div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={onClose}
                            className="w-full bg-cyber-orange text-black font-black py-4 hover:bg-white transition-all duration-300 rounded uppercase tracking-widest text-sm"
                        >
                            Enter Command Center
                        </button>
                    </div>
                </GlassCard>
            </motion.div>
        </div>
    );
};

export default WelcomeModal;
