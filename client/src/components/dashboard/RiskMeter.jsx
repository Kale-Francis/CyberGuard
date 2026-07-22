import React from 'react';
import { motion } from 'framer-motion';

const RiskMeter = ({ score }) => {
    const color = score > 70 ? '#ef4444' : score > 40 ? '#f97316' : '#22c55e';
    const pct = Math.min(100, score);
    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center">
                <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">Risk Level</span>
                <span className="text-2xl font-black font-mono" style={{ color }}>{score}</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                />
            </div>
            <p className="text-[10px] font-mono text-gray-500 uppercase">
                {score > 70 ? 'CRITICAL — IMMEDIATE ACTION REQUIRED' : score > 40 ? 'ELEVATED — REVIEW FINDINGS' : 'NOMINAL — SYSTEM SECURE'}
            </p>
        </div>
    );
};

export default RiskMeter;
