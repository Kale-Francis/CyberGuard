import React from 'react';
import { motion } from 'framer-motion';
import { Monitor, Cpu, Sparkles } from 'lucide-react';

const ExtensionTab = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-black text-white uppercase tracking-tighter flex items-center gap-2">
                        <Monitor className="w-5 h-5 text-cyber-orange" />
                        IDE Extension
                    </h2>
                    <p className="text-xs text-gray-500 font-mono mt-1">Native security feedback directly in your development environment.</p>
                </div>
            </div>

            <div className="relative p-12 rounded-2xl border border-white/5 bg-white/[0.01] overflow-hidden flex flex-col items-center justify-center text-center min-h-[400px]">
                {/* Background Glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyber-orange/10 blur-[100px] rounded-full pointer-events-none" />

                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="relative z-10"
                >
                    <div className="w-20 h-20 bg-black rounded-3xl border border-cyber-orange/30 flex items-center justify-center mb-6 mx-auto shadow-2xl shadow-cyber-orange/20">
                        <Cpu className="w-10 h-10 text-cyber-orange animate-pulse" />
                    </div>

                    <h3 className="text-2xl font-black text-white uppercase tracking-widest mb-2">Coming Soon</h3>
                    <p className="text-xs text-cyber-orange font-mono uppercase tracking-[0.3em] mb-8 animate-pulse">Establishing Neural Link...</p>

                    <div className="max-w-md mx-auto p-4 rounded-xl border border-white/5 bg-black/40 backdrop-blur-md">
                        <div className="flex items-start gap-3 text-left">
                            <Sparkles className="w-4 h-4 text-cyber-orange mt-0.5 flex-shrink-0" />
                            <p className="text-[11px] text-gray-400 font-mono leading-relaxed">
                                We are currently developing our native VS Code and JetBrains plugins.
                                Secure your API key in the <span className="text-white">API Access</span> tab to be ready for the first deployment wave.
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* Visual Decorative Code Lines */}
                <div className="absolute bottom-8 left-8 right-8 flex justify-between opacity-10 font-mono text-[8px] text-gray-500 pointer-events-none">
                    <p>INIT_EXTENSION_V1.0.4</p>
                    <p>AWAITING_STABLE_UPLINK</p>
                    <p>CYBERGUARD_CORE_V2</p>
                </div>
            </div>
        </div>
    );
};

export default ExtensionTab;
