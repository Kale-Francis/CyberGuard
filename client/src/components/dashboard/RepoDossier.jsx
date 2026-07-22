import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ShieldAlert, Cpu, Activity, Fingerprint, Lock, Shield, Target, Map, Check, RefreshCw, Zap } from 'lucide-react';

const RepoDossier = ({ scan, onBack, onFix, isFixing, fixedIds, session }) => {
    if (!scan) return null;

    // Parse details if it's a string, or use directly if it's an object
    const details = typeof scan.details === 'string' ? JSON.parse(scan.details) : (scan.details || {});
    const vulns = scan.vulnerabilities || details.vulnerabilities || [];

    // Extract Granular Scope
    let displaySummary = scan.summary || "No executive summary available for this target.";
    let granularScope = null;

    if (displaySummary.includes('[GRANULAR_SCAN]')) {
        const scopeMatch = displaySummary.match(/\[SCOPE:\s*(.*?)\]/);
        if (scopeMatch && scopeMatch[1]) {
            granularScope = scopeMatch[1].split(',');
        }
        displaySummary = displaySummary.replace(/\[GRANULAR_SCAN\]\s*\[SCOPE:.*?\]/g, '').trim();
    }

    // Derive FBI-style stats
    const criticalCount = vulns.filter(v => v.severity === 'critical').length;
    const highCount = vulns.filter(v => v.severity === 'high').length;
    const medCount = vulns.filter(v => v.severity === 'medium').length;
    const lowCount = vulns.filter(v => v.severity === 'low').length;

    const riskColor = scan.risk_score > 70 ? 'text-red-500' : scan.risk_score > 40 ? 'text-cyber-orange' : 'text-cyber-green';
    const riskBg = scan.risk_score > 70 ? 'bg-red-500/10 border-red-500/30' : scan.risk_score > 40 ? 'bg-cyber-orange/10 border-cyber-orange/30' : 'bg-cyber-green/10 border-cyber-green/30';

    // Determine target name
    const targetName = scan.repo_url ? scan.repo_url.replace('https://github.com/', '') : 'UNKNOWN TARGET';

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col h-full bg-[#0a0a0a] rounded-xl border border-white/10 overflow-hidden"
        >
            {/* Dossier Header */}
            <header className="border-b border-white/10 p-4 bg-black/60 flex items-center justify-between z-10">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="p-2 rounded hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <div className="flex items-center gap-2">
                            <Shield className="w-4 h-4 text-cyber-orange" />
                            <h2 className="font-mono text-sm uppercase tracking-widest text-gray-400">Threat Intelligence Dossier</h2>
                        </div>
                        <h1 className="font-mono font-black text-xl text-white tracking-tight mt-1">
                            TARGET: {targetName}
                        </h1>
                    </div>
                </div>
                <div className="text-right">
                    <p className="font-mono text-[10px] text-gray-500 uppercase tracking-widest">Operation Timestamp</p>
                    <p className="font-mono text-xs text-cyber-orange">{new Date(scan.created_at).toISOString()}</p>
                </div>
            </header>

            {/* Dossier Body */}
            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-white/10">
                <div className="max-w-6xl mx-auto space-y-6">

                    {/* Top Row: Briefing & Matrix */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* Executive Summary */}
                        <div className="lg:col-span-2 border border-white/10 bg-[#0a0a0a] rounded-lg p-6 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-cyber-orange"></div>
                            <h3 className="font-mono text-xs uppercase text-gray-500 tracking-widest mb-4 flex items-center gap-2">
                                <Fingerprint className="w-4 h-4 text-cyber-orange" />
                                Executive Briefing
                            </h3>
                            <p className="font-mono text-sm text-gray-300 leading-relaxed type-writer">
                                {displaySummary}
                            </p>

                            {granularScope && (
                                <div className="mt-4 bg-white/5 border border-dashed border-white/20 rounded-lg p-3">
                                    <p className="font-mono text-[10px] text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                                        <Target className="w-3 h-3" />
                                        Target Scope Limitation Active
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {granularScope.map((path, i) => (
                                            <span key={i} className="text-xs font-mono text-cyber-orange bg-cyber-orange/5 px-2 py-1 rounded border border-cyber-orange/20">
                                                {path}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="mt-6 flex flex-wrap gap-4">
                                <ScanChip label="Status" value={scan.status.toUpperCase()} />
                                <ScanChip label="Vulnerabilities" value={vulns.length} />
                                <ScanChip label="Clearance Required" value="LEVEL 4" />
                            </div>
                        </div>

                        {/* Threat Matrix Assessment */}
                        <div className={`border rounded-lg p-6 flex flex-col items-center justify-center text-center ${riskBg}`}>
                            <Activity className={`w-8 h-8 mb-4 ${riskColor}`} />
                            <p className="font-mono text-xs uppercase text-gray-400 tracking-widest mb-2">Calculated Threat Level</p>
                            <h4 className={`text-6xl font-black font-mono tracking-tighter ${riskColor}`}>
                                {scan.risk_score}
                            </h4>
                            <p className="text-xs font-mono text-gray-500 mt-4 uppercase">
                                {scan.risk_score > 70 ? 'CRITICAL RISK - IMMEDIATE ACTION REQUIRED' : scan.risk_score > 40 ? 'ELEVATED RISK - REVIEW ADVISED' : 'NOMINAL RISK - SECURE COMPLIANT'}
                            </p>
                        </div>
                    </div>

                    {/* Breakdown Stats */}
                    <div className="grid grid-cols-4 gap-4">
                        <ThreatStat label="CRITICAL" value={criticalCount} color="text-red-500" border="border-red-500/30" bg="bg-red-500/10" />
                        <ThreatStat label="HIGH" value={highCount} color="text-orange-500" border="border-orange-500/30" bg="bg-orange-500/10" />
                        <ThreatStat label="MEDIUM" value={medCount} color="text-yellow-500" border="border-yellow-500/30" bg="bg-yellow-500/10" />
                        <ThreatStat label="LOW" value={lowCount} color="text-blue-500" border="border-blue-500/30" bg="bg-blue-500/10" />
                    </div>

                    {/* Detected Offenses List */}
                    <div>
                        <h3 className="font-mono text-xs uppercase text-gray-500 tracking-widest mb-4 mt-8 flex items-center gap-2 border-b border-white/10 pb-2">
                            <Target className="w-4 h-4 text-cyber-orange" />
                            Detected Offenses & Vulnerabilities ({vulns.length})
                        </h3>

                        {vulns.length > 0 ? (
                            <div className="space-y-4">
                                {vulns.map((vuln, idx) => (
                                    <div key={idx} className="border border-white/10 rounded-lg bg-[#0a0a0a] overflow-hidden">
                                        <div className="border-b border-white/5 bg-white/[0.02] p-3 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <Badge severity={vuln.severity} />
                                                <span className="font-mono text-sm text-white">{vuln.type || 'Unknown Vulnerability'}</span>
                                            </div>
                                            <span className="font-mono text-xs text-gray-500 border border-white/10 px-2 py-1 rounded bg-black">
                                                LINE: {vuln.line || 'N/A'}
                                            </span>
                                        </div>
                                        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <p className="font-mono text-[10px] text-gray-500 uppercase tracking-widest mb-1">Description</p>
                                                <p className="text-sm text-gray-300 font-mono leading-relaxed">{vuln.description}</p>
                                            </div>
                                            <div>
                                                <p className="font-mono text-[10px] text-gray-500 uppercase tracking-widest mb-1">Recommended Action</p>
                                                <p className="text-sm text-cyber-green font-mono leading-relaxed bg-cyber-green/5 p-3 rounded border border-cyber-green/20 mb-3">
                                                    {vuln.ai_suggestion || vuln.suggestion || 'No automated suggestion available. Manual review required.'}
                                                </p>

                                                {/* FIX BUTTON */}
                                                {(vuln.ai_suggestion || vuln.suggestion) && (
                                                    <button
                                                        onClick={() => onFix(vuln.id || idx)}
                                                        disabled={isFixing === (vuln.id || idx) || fixedIds.includes(vuln.id || idx)}
                                                        className={`w-full flex items-center justify-center gap-2 py-2 rounded font-mono text-xs transition-all border ${fixedIds.includes(vuln.id || idx)
                                                            ? 'bg-green-500/20 border-green-500/50 text-green-400'
                                                            : isFixing === (vuln.id || idx)
                                                                ? 'bg-white/5 border-white/10 text-gray-500 cursor-not-allowed'
                                                                : 'bg-cyber-orange text-black font-black hover:bg-white'
                                                            }`}
                                                    >
                                                        {fixedIds.includes(vuln.id || idx) ? (
                                                            <> <Check className="w-3.5 h-3.5" /> PATCH_DEPLOYED </>
                                                        ) : isFixing === (vuln.id || idx) ? (
                                                            <> <RefreshCw className="w-3.5 h-3.5 animate-spin" /> GENERATING_PATCH </>
                                                        ) : (
                                                            <> <Zap className="w-3.5 h-3.5" /> DEPLOY CYBERFIX </>
                                                        )}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-12 text-center border border-white/5 rounded-lg bg-black/50 border-dashed">
                                <Shield className="w-12 h-12 text-gray-700 mx-auto mb-4 opacity-50" />
                                <p className="font-mono text-gray-500">NO VULNERABILITIES DETECTED ON TARGET TARGET</p>
                            </div>
                        )}
                    </div>

                </div>
            </div>

            {/* Background Map Graphic Element (Visual Only) */}
            <div className="absolute inset-0 pointer-events-none opacity-5 flex items-center justify-center -z-10">
                <Map className="w-[800px] h-[800px]" strokeWidth={0.5} />
            </div>
        </motion.div>
    );
};

// Helper Components
const ScanChip = ({ label, value }) => (
    <div className="border border-white/10 bg-black rounded p-2 flex items-center gap-2">
        <span className="font-mono text-[10px] text-gray-500 uppercase tracking-widest">{label}</span>
        <span className="font-mono text-xs text-white uppercase">{value}</span>
    </div>
);

const ThreatStat = ({ label, value, color, border, bg }) => (
    <div className={`p-4 rounded-lg border ${border} ${bg} text-center`}>
        <p className={`font-mono text-[10px] uppercase tracking-widest ${color}`}>{label}</p>
        <p className={`font-mono text-3xl font-black mt-2 ${color}`}>{value}</p>
    </div>
);

const Badge = ({ severity }) => {
    const s = (severity || '').toLowerCase();
    let style = 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    if (s === 'critical') style = 'bg-red-500/20 text-red-500 border-red-500/30';
    if (s === 'high') style = 'bg-orange-500/20 text-orange-500 border-orange-500/30';
    if (s === 'medium') style = 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
    if (s === 'low') style = 'bg-blue-500/20 text-blue-500 border-blue-500/30';

    return (
        <span className={`font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded border ${style}`}>
            {s || 'UNKNOWN'}
        </span>
    );
};

export default RepoDossier;
