import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, RefreshCw, Github, ChevronRight } from 'lucide-react';
import GlassCard from '../ui/GlassCard';

const RescanModal = ({ isOpen, onClose, scans, onRescan, userTier, totalScans }) => {
    const maxScans = userTier === 'free' ? 3 : 'Unlimited';
    const remaining = userTier === 'free' ? Math.max(0, 3 - totalScans) : '∞';

    // Get unique repository URLs from scan history
    const uniqueRepos = Array.from(new Set(scans.map(s => s.repo_url)))
        .map(url => {
            const lastScan = scans.find(s => s.repo_url === url);
            return {
                url,
                name: url.split('/').pop(),
                lastScanned: lastScan.created_at,
                riskScore: lastScan.risk_score
            };
        })
        .sort((a, b) => new Date(b.lastScanned) - new Date(a.lastScanned));

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        className="w-full max-w-xl bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden flex flex-col max-h-[80vh]"
                    >
                        <div className="p-5 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                            <div className="flex items-center gap-2">
                                <RefreshCw className="w-4 h-4 text-cyber-orange" />
                                <h2 className="text-sm font-bold uppercase tracking-widest text-white">Select Target for Rescan</h2>
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-white/10 text-gray-400 bg-white/5 ml-2">
                                    CREDITS: {remaining} / {maxScans} (New Targets)
                                </span>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-1.5 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin scrollbar-thumb-white/5">
                            {uniqueRepos.length === 0 ? (
                                <div className="text-center py-10">
                                    <p className="text-xs font-mono text-gray-500 uppercase">No prior operations detected</p>
                                </div>
                            ) : (
                                uniqueRepos.map((repo, i) => (
                                    <button
                                        key={i}
                                        onClick={() => {
                                            onRescan(repo.url);
                                            onClose();
                                        }}
                                        className="w-full flex items-center justify-between p-3 rounded-xl border border-white/5 hover:border-cyber-orange/30 bg-white/[0.02] hover:bg-cyber-orange/5 transition-all text-left group"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="p-2 bg-black rounded-lg border border-white/10 group-hover:border-cyber-orange/30 transition-colors">
                                                <Github className="w-4 h-4 text-gray-400 group-hover:text-cyber-orange" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-white truncate">{repo.name}</p>
                                                <p className="text-[10px] text-gray-500 font-mono">
                                                    LAST_OP: {new Date(repo.lastScanned).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="text-right">
                                                <p className={`text-[10px] font-black font-mono ${repo.riskScore > 70 ? 'text-red-400' :
                                                    repo.riskScore > 30 ? 'text-yellow-400' : 'text-green-400'
                                                    }`}>
                                                    {repo.riskScore}
                                                </p>
                                            </div>
                                            <ChevronRight className="w-3.5 h-3.5 text-gray-600 group-hover:text-white transition-transform group-hover:translate-x-0.5" />
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>

                        <div className="p-4 border-t border-white/5 bg-black/50 text-center">
                            <p className="text-[9px] font-mono text-gray-500 uppercase tracking-tighter">
                                Note: Re-analyzing existing targets is FREE and does NOT consume new target credits.
                            </p>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default RescanModal;
