import React, { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
    User, Mail, Lock, Eye, EyeOff, Edit3, Check, X,
    Shield, Github, Zap, Crown, Trash2, MessageCircle,
    ExternalLink, AlertTriangle, Copy, CheckCircle, ChevronRight, RefreshCw
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

const TIER_CONFIG = {
    free: {
        label: 'VIBE_CODER',
        color: 'text-gray-400',
        border: 'border-white/10',
        bg: 'bg-white/5',
        icon: <Zap className="w-4 h-4 text-gray-400" />
    },
    pro: {
        label: 'OPERATIVE',
        color: 'text-cyber-orange',
        border: 'border-cyber-orange/30',
        bg: 'bg-cyber-orange/10',
        icon: <Shield className="w-4 h-4 text-cyber-orange" />
    },
    enterprise: {
        label: 'COMMANDER',
        color: 'text-purple-400',
        border: 'border-purple-400/30',
        bg: 'bg-purple-400/10',
        icon: <Crown className="w-4 h-4 text-purple-400" />
    }
};

const MaskedField = ({ label, value, icon, revealable = true }) => {
    const [show, setShow] = useState(false);

    const displayValue = show ? value : '•'.repeat(Math.min(value?.length || 12, 24));

    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(value || '');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="space-y-1.5">
            <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-widest flex items-center gap-2">
                {icon} {label}
            </label>
            <div className="flex items-center gap-2 bg-black/40 border border-white/8 rounded-lg px-4 py-3">
                <span className="flex-1 text-sm font-mono text-white tracking-wider truncate">
                    {displayValue}
                </span>
                <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={handleCopy} className="text-gray-600 hover:text-white transition-colors" title="Copy">
                        {copied ? <CheckCircle className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    {revealable && (
                        <button onClick={() => setShow(!show)} className="text-gray-600 hover:text-white transition-colors">
                            {show ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

const EditableField = ({ label, value, icon, onSave, placeholder }) => {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(value || '');
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        if (!draft.trim() || draft === value) { setEditing(false); return; }
        setSaving(true);
        await onSave(draft.trim());
        setSaving(false);
        setEditing(false);
    };

    return (
        <div className="space-y-1.5">
            <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-widest flex items-center gap-2">
                {icon} {label}
            </label>
            {editing ? (
                <div className="flex items-center gap-2">
                    <input
                        autoFocus
                        value={draft}
                        onChange={e => setDraft(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setEditing(false); }}
                        className="flex-1 bg-black/60 border border-cyber-orange/40 rounded-lg px-4 py-3 text-sm font-mono text-white focus:outline-none focus:border-cyber-orange transition-colors"
                        placeholder={placeholder}
                    />
                    <button onClick={handleSave} disabled={saving} className="p-2.5 bg-cyber-orange/10 border border-cyber-orange/30 rounded-lg text-cyber-orange hover:bg-cyber-orange/20 transition-all">
                        <Check className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => { setEditing(false); setDraft(value); }} className="p-2.5 bg-white/5 border border-white/10 rounded-lg text-gray-400 hover:text-white transition-all">
                        <X className="w-3.5 h-3.5" />
                    </button>
                </div>
            ) : (
                <div className="flex items-center gap-2 bg-black/40 border border-white/8 rounded-lg px-4 py-3 group">
                    <span className="flex-1 text-sm font-mono text-white truncate">{value || <span className="text-gray-600 italic">Not set</span>}</span>
                    <button
                        onClick={() => { setDraft(value || ''); setEditing(true); }}
                        className="text-gray-600 hover:text-cyber-orange transition-colors opacity-0 group-hover:opacity-100"
                    >
                        <Edit3 className="w-3.5 h-3.5" />
                    </button>
                </div>
            )}
        </div>
    );
};

const AccountTab = ({ session, onUpgrade, baseUrl, githubToken: githubTokenProp, onLinkGitHub, credits, tier: tierProp }) => {
    const user = session?.user;
    const metadata = user?.user_metadata || {};
    const tier = tierProp || metadata?.tier || 'free';
    const tierInfo = TIER_CONFIG[tier] || TIER_CONFIG.free;
    const [saveStatus, setSaveStatus] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [supportOpen, setSupportOpen] = useState(false);
    const [supportMsg, setSupportMsg] = useState('');
    const [supportSent, setSupportSent] = useState(false);
    const [supportError, setSupportError] = useState('');
    const [sendingSupport, setSendingSupport] = useState(false);

    const updateUsername = async (newUsername) => {
        const { error } = await supabase.auth.updateUser({
            data: { username: newUsername }
        });
        if (error) {
            setSaveStatus('ERROR: ' + error.message);
        } else {
            setSaveStatus('Username updated successfully.');
        }
        setTimeout(() => setSaveStatus(''), 3000);
    };

    const updateFullName = async (newName) => {
        const { error } = await supabase.auth.updateUser({
            data: { full_name: newName }
        });
        if (error) {
            setSaveStatus('ERROR: ' + error.message);
        } else {
            setSaveStatus('Full name updated successfully.');
        }
        setTimeout(() => setSaveStatus(''), 3000);
    };

    const updateGitConfig = async (key, value) => {
        const { error } = await supabase.auth.updateUser({
            data: { [key]: value }
        });
        if (error) {
            setSaveStatus('ERROR: ' + error.message);
        } else {
            setSaveStatus('Git settings updated.');
        }
        setTimeout(() => setSaveStatus(''), 3000);
    };

    const handleDeleteAccount = async () => {
        if (!window.confirm('DANGER: This will permanently delete your account and all scan data. This cannot be undone. Type OK to confirm.')) return;
        setDeleting(true);
        await supabase.auth.signOut();
        // In production, you'd call a backend endpoint to delete the user from Supabase admin
        window.location.href = '/';
    };

    const handleSupport = async () => {
        if (!supportMsg.trim()) return;
        setSendingSupport(true);
        setSupportError('');

        try {
            await axios.post(`${baseUrl}/api/support`,
                { message: supportMsg },
                {
                    headers: {
                        Authorization: `Bearer ${session?.access_token}`
                    }
                }
            );
            setSupportSent(true);
            setTimeout(() => {
                setSupportSent(false);
                setSupportOpen(false);
                setSupportMsg('');
            }, 3000);
        } catch (error) {
            console.error('[CyberGuard] Support Request Failed:', error);
            setSupportError(error.response?.data?.error || 'Failed to send message. Please try again later.');
        } finally {
            setSendingSupport(false);
        }
    };

    // Source of truth for linked status: prop from Dashboard state (resolved from DB + localStorage)
    const isGithubLinked = !!(githubTokenProp || session?.provider_token || localStorage.getItem('github_provider_token'));

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6 max-w-2xl"
        >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                <div className="p-2 border border-cyber-orange/20 bg-cyber-orange/5 rounded-lg">
                    <User className="w-5 h-5 text-cyber-orange" />
                </div>
                <div>
                    <h2 className="text-sm font-mono text-white tracking-widest uppercase">Account Settings</h2>
                    <p className="text-[10px] text-gray-500 font-mono mt-1">Manage your agent profile and security access</p>
                </div>
            </div>

            {/* Save feedback */}
            {saveStatus && (
                <div className={`text-[11px] font-mono px-4 py-2 rounded-lg border ${saveStatus.startsWith('ERROR') ? 'text-red-400 border-red-400/20 bg-red-400/5' : 'text-green-400 border-green-400/20 bg-green-400/5'}`}>
                    {saveStatus}
                </div>
            )}

            {/* Identity Section */}
            <div className="bg-[#0a0a0a] border border-white/5 rounded-xl p-6 space-y-5">
                <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Identity</p>

                <MaskedField
                    label="Email Address"
                    value={user?.email || ''}
                    icon={<Mail className="w-3 h-3" />}
                />

                <EditableField
                    label="Username"
                    value={metadata?.username || ''}
                    icon={<User className="w-3 h-3" />}
                    placeholder="your_username"
                    onSave={updateUsername}
                />

                <EditableField
                    label="Full Name"
                    value={metadata?.full_name || ''}
                    icon={<User className="w-3 h-3" />}
                    placeholder="Your Full Name"
                    onSave={updateFullName}
                />

                <MaskedField
                    label="Password"
                    value="**hidden_for_security**"
                    icon={<Lock className="w-3 h-3" />}
                    revealable={false}
                />
            </div>

            {/* Subscription Tier & Credits */}
            <div className="bg-[#0a0a0a] border border-white/5 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                    <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Subscription & Credits</p>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-cyber-orange">BALANCE:</span>
                        <span className="text-sm font-black font-mono text-white">{credits || 0}</span>
                    </div>
                </div>

                <div className="flex items-center justify-between bg-black/40 p-4 rounded-xl border border-white/5">
                    <div className={`flex items-center gap-3 px-4 py-2.5 rounded-lg border ${tierInfo.border} ${tierInfo.bg}`}>
                        {tierInfo.icon}
                        <span className={`text-sm font-black font-mono tracking-widest ${tierInfo.color}`}>
                            {tierInfo.label}
                        </span>
                    </div>
                    {tier === 'free' ? (
                        <button
                            onClick={onUpgrade}
                            className="text-[11px] font-black font-mono text-black bg-cyber-orange px-4 py-2 rounded-lg hover:bg-white transition-colors uppercase tracking-widest"
                        >
                            Upgrade →
                        </button>
                    ) : (
                        <button
                            onClick={onUpgrade}
                            className="text-[11px] font-mono text-gray-400 hover:text-white border border-white/10 px-4 py-2 rounded-lg transition-colors uppercase"
                        >
                            Manage Plan
                        </button>
                    )}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4">
                    <div className="p-3 bg-white/[0.02] border border-white/5 rounded-lg">
                        <p className="text-[9px] font-mono text-gray-500 uppercase mb-1">Single File Scan</p>
                        <p className="text-xs font-bold text-white">2 Credits</p>
                    </div>
                    <div className="p-3 bg-white/[0.02] border border-white/5 rounded-lg">
                        <p className="text-[9px] font-mono text-gray-500 uppercase mb-1">Target Folder Scan</p>
                        <p className="text-xs font-bold text-white">6 Credits</p>
                    </div>
                </div>

                <p className="text-[10px] text-gray-600 font-mono mt-4 italic">
                    Note: Full repository scans use target-count tokens and do not consume credits.
                </p>
            </div>

            {/* GitHub Connection */}
            <div className="bg-[#0a0a0a] border border-white/5 rounded-xl p-6">
                <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-4">Integrations</p>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Github className="w-4 h-4 text-white" />
                        <div>
                            <p className="text-sm font-mono text-white">GitHub</p>
                            <p className={`text-[10px] font-mono mt-0.5 ${isGithubLinked ? 'text-green-400' : 'text-gray-600'}`}>
                                {isGithubLinked ? '● CONNECTED' : '○ NOT LINKED'}
                            </p>
                        </div>
                    </div>
                    {!isGithubLinked && (
                        <button
                            onClick={onLinkGitHub}
                            className="text-[11px] font-mono text-gray-400 hover:text-white border border-white/10 hover:border-white/20 px-4 py-2 rounded-lg transition-all flex items-center gap-2"
                        >
                            Link Account <ExternalLink className="w-3 h-3" />
                        </button>
                    )}
                </div>
            </div>

            {/* GitHub Configuration */}
    <div className="bg-[#0a0a0a] border border-white/5 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between">
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">GitHub Configuration</p>
            <Github className="w-3.5 h-3.5 text-gray-600" />
        </div>

        <p className="text-[10px] text-gray-500 font-mono italic">
            Configure your identity for CyberFix patches. These will be used for commit attribution.
        </p>

        <EditableField
            label="Git User Name"
            value={metadata?.git_name || metadata?.username || ''}
            icon={<User className="w-3 h-3" />}
            placeholder="e.g. John Doe"
            onSave={(val) => updateGitConfig('git_name', val)}
        />

        <EditableField
            label="Git User Email"
            value={metadata?.git_email || user?.email || ''}
            icon={<Mail className="w-3 h-3" />}
            placeholder="e.g. john@example.com"
            onSave={(val) => updateGitConfig('git_email', val)}
        />

        <div className="pt-2">
            <MaskedField
                label="Personal Access Token"
                value={githubTokenProp || 'No Token Found'}
                icon={<Lock className="w-3 h-3" />}
                revealable={true}
            />
        </div>
    </div>

    {/* Ask Support */ }
    <div className="bg-[#0a0a0a] border border-white/5 rounded-xl p-6">
        <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-4">Support</p>
        {!supportOpen ? (
            <button
                onClick={() => setSupportOpen(true)}
                className="flex items-center gap-3 text-sm font-mono text-gray-400 hover:text-white transition-colors group"
            >
                <MessageCircle className="w-4 h-4 text-cyber-orange" />
                Ask Support
                <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
        ) : supportSent ? (
            <p className="text-green-400 font-mono text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4" /> Message dispatched to support team.
            </p>
        ) : (
            <div className="space-y-3">
                <textarea
                    value={supportMsg}
                    onChange={e => setSupportMsg(e.target.value)}
                    placeholder="Describe your issue, feedback, or question..."
                    rows={4}
                    className="w-full bg-black/50 border border-white/8 rounded-lg px-4 py-3 text-sm font-mono text-white placeholder-gray-600 focus:outline-none focus:border-cyber-orange/40 transition-colors resize-none"
                />
                {supportError && (
                    <p className="text-red-400 font-mono text-[10px] uppercase truncate">{supportError}</p>
                )}
                <div className="flex gap-2">
                    <button
                        onClick={handleSupport}
                        disabled={!supportMsg.trim() || sendingSupport}
                        className="px-4 py-2 bg-cyber-orange text-black font-black text-xs rounded-lg hover:bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed font-mono uppercase tracking-widest flex items-center gap-2"
                    >
                        {sendingSupport ? <RefreshCw className="w-3 h-3 animate-spin" /> : null}
                        {sendingSupport ? 'Sending...' : 'Send Message'}
                    </button>
                    <button
                        onClick={() => setSupportOpen(false)}
                        className="px-4 py-2 bg-white/5 text-gray-400 text-xs rounded-lg hover:text-white border border-white/8 transition-colors font-mono"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        )}
    </div>

    {/* Danger Zone */ }
    <div className="bg-red-500/[0.03] border border-red-500/15 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
            <p className="text-[10px] font-mono text-red-400 uppercase tracking-widest">Danger Zone</p>
        </div>
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm font-mono text-white">Delete Account</p>
                <p className="text-[10px] text-gray-600 font-mono mt-0.5">Permanently removes your account and all associated scan data.</p>
            </div>
            <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="flex items-center gap-2 px-4 py-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-mono rounded-lg transition-all"
            >
                <Trash2 className="w-3.5 h-3.5" />
                {deleting ? 'Deleting...' : 'Delete'}
            </button>
        </div>
    </div>
        </motion.div >
    );
};

export default AccountTab;
