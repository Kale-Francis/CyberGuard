import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Shield, Terminal, CheckCircle, AlertTriangle, Activity,
    Github, Zap, LogOut, User, CreditCard, ChevronRight,
    BarChart2, Lock, RefreshCw, Settings, Search, X,
    Monitor, Cpu, BookOpen
} from 'lucide-react';
import WelcomeModal from '../components/dashboard/WelcomeModal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import RepoDossier from '../components/dashboard/RepoDossier';
import ApiTab from '../components/dashboard/ApiTab';
import FileTree from '../components/dashboard/FileTree';

import ExtensionTab from '../components/dashboard/ExtensionTab';
import UpgradeModal from '../components/dashboard/UpgradeModal';
import StatBadge from '../components/dashboard/StatBadge';
import AccountTab from '../components/dashboard/AccountTab';
import RescanModal from '../components/dashboard/RescanModal';

const BASE_URL = import.meta.env.PROD ? '' : 'http://localhost:3000';

// Helper functions for risk colors
const riskColor = (score) => {
    if (score > 70) return 'text-red-400';
    if (score > 30) return 'text-cyber-orange';
    return 'text-green-400';
};

const riskBg = (score) => {
    if (score > 70) return 'bg-red-500/10 border-red-500/30';
    if (score > 30) return 'bg-cyber-orange/10 border-cyber-orange/30';
    return 'bg-green-500/10 border-green-500/30';
};

// ── Main Dashboard ──────────────────────────────────────────

const Dashboard = () => {
    const [session, setSession] = useState(null);
    const [scans, setScans] = useState([]);
    const [repos, setRepos] = useState([]);
    const [repoUrl, setRepoUrl] = useState('');
    const [repoTree, setRepoTree] = useState(null); // File tree metadata
    const [treeLoading, setTreeLoading] = useState(false);
    const [selectedPaths, setSelectedPaths] = useState([]); // User selected paths
    const [githubToken, setGithubToken] = useState(localStorage.getItem('github_provider_token') || '');
    const [scanning, setScanning] = useState(false);
    const [showWelcome, setShowWelcome] = useState(false);
    const [selectedScan, setSelectedScan] = useState(null);
    const [activeTab, setActiveTab] = useState('scan');
    const [apiKey, setApiKey] = useState('');
    const [isRotating, setIsRotating] = useState(false);
    const [isFixing, setIsFixing] = useState(null);
    const [fixedIds, setFixedIds] = useState([]);
    const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
    const [credits, setCredits] = useState(0);
    const [userTier, setUserTier] = useState('free');
    const [expiryDate, setExpiryDate] = useState(null);

    const priceMap = { blob: 2, tree: 6 };
    const [scanLog, setScanLog] = useState([]);
    const [loading, setLoading] = useState(true);       // Session resolution
    const [scansLoading, setScansLoading] = useState(false); // Scan history fetch
    const [reposLoading, setReposLoading] = useState(false); // Repos fetch
    const [profileLoading, setProfileLoading] = useState(true); // Profile/Token resolution
    const [isRescanOpen, setIsRescanOpen] = useState(false);
    const [dossierLoading, setDossierLoading] = useState(false);

    // Derived stats
    const latestScan = scans?.[0] || null;
    const totalScans = scans?.length || 0;
    const criticalScans = scans?.filter(s => s.risk_score > 70).length || 0;
    const avgRisk = scans?.length
        ? Math.round(scans.reduce((a, b) => a + (b.risk_score || 0), 0) / scans.length)
        : 0;

    const fetchRepoTree = async (url, token) => {
        if (!url) return;
        setTreeLoading(true);
        setRepoTree(null);
        setSelectedPaths([]); // Reset selections

        try {
            // Parse owner/repo from URL
            const urlParts = new URL(url).pathname.split('/').filter(Boolean);
            if (urlParts.length < 2) throw new Error("Invalid GitHub URL");
            const owner = urlParts[0];
            const repo = urlParts[1].replace('.git', '');

            const { data } = await axios.get(`${BASE_URL}/api/github/${owner}/${repo}/tree`, {
                headers: {
                    Authorization: `Bearer ${session?.access_token}`,
                    'x-github-token': token || githubToken || localStorage.getItem('github_provider_token')
                }
            });

            // Format into a usable tree structure, filtering out non-text blobs if possible
            // We'll keep it flat for now and build a simple UI
            setRepoTree(data);

        } catch (e) {
            console.error('Failed to fetch repo tree:', e);
            // Non-fatal, just means they must scan the whole repo
        } finally {
            setTreeLoading(false);
        }
    };

    const fetchScans = async (s) => {
        setScansLoading(true);
        try {
            const { data } = await axios.get(`${BASE_URL}/api/scan/history`, {
                headers: { Authorization: `Bearer ${s.access_token}` }
            });
            setScans(data);

            // Also refresh profile for credits, tier, and expiry
            const { data: profile } = await supabase
                .from('profiles')
                .select('credits, subscription_tier, subscription_end_date')
                .eq('id', s.user.id)
                .single();
            if (profile) {
                setCredits(profile.credits);
                if (profile.subscription_tier) setUserTier(profile.subscription_tier);
                if (profile.subscription_end_date) setExpiryDate(profile.subscription_end_date);
            }
        } catch (e) {
            console.error('Failed to fetch scans:', e);
        } finally {
            setScansLoading(false);
        }
    };

    const fetchRepos = async (s) => {
        setReposLoading(true);
        try {
            // _resolvedToken is set by the sequential initDashboard() to guarantee ordering.
            // Fall through the chain: resolved token → OAuth token → state → localStorage
            const providerToken = s._resolvedToken
                || s.provider_token
                || githubToken
                || localStorage.getItem('github_provider_token');

            if (!providerToken) {
                setReposLoading(false);
                return;
            }

            const { data } = await axios.get(`${BASE_URL}/api/github/repos`, {
                headers: {
                    Authorization: `Bearer ${s.access_token}`,
                    'x-github-token': providerToken
                }
            });
            setRepos(data);
        } catch (e) {
            console.error('Failed to fetch repos:', e);
        } finally {
            setReposLoading(false);
        }
    };

    // Fetch full scan details (includes vulnerabilities) by ID
    const fetchScanDetails = async (scan) => {
        // If same scan already loaded with vulns, just open it
        if (selectedScan?.id === scan.id && selectedScan?.vulnerabilities) {
            setSelectedScan(null);
            return;
        }
        setDossierLoading(true);
        setSelectedScan(null);
        try {
            const { data } = await axios.get(`${BASE_URL}/api/scan/${scan.id}`, {
                headers: { Authorization: `Bearer ${session?.access_token}` }
            });
            setSelectedScan(data);
        } catch (e) {
            console.error('Failed to fetch scan details:', e);
            // Fallback: show with whatever data we have from history
            setSelectedScan(scan);
        } finally {
            setDossierLoading(false);
        }
    };

    useEffect(() => {
        const initDashboard = async () => {
            const { data: { session: currentSession } } = await supabase.auth.getSession();

            if (!currentSession) {
                window.location.href = '/login';
                return;
            }

            setSession(currentSession);
            fetchScans(currentSession);

            // ── 1. Fetch profile from DB ──
            let resolvedGithubToken = currentSession.provider_token || null;
            try {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('api_key, github_token, credits, subscription_tier')
                    .eq('id', currentSession.user.id)
                    .single();

                if (profile?.api_key) setApiKey(profile.api_key);
                if (profile?.credits !== undefined) setCredits(profile.credits);
                if (profile?.subscription_tier) setUserTier(profile.subscription_tier);
                if (profile?.github_token) {
                    resolvedGithubToken = profile.github_token;
                    localStorage.setItem('github_provider_token', profile.github_token);
                }
            } catch (e) {
                console.warn('[CyberGuard] Profile fetch error:', e.message);
            }

            // ── 2. Fallback to localStorage ──
            if (!resolvedGithubToken) {
                resolvedGithubToken = localStorage.getItem('github_provider_token') || null;
            }

            // ── 3. Sync fresh OAuth token if it just arrived ──
            if (currentSession.provider_token && currentSession.provider_token !== resolvedGithubToken) {
                resolvedGithubToken = currentSession.provider_token;
                // Use async IIFE to avoid chaining .catch on the Supabase QueryBuilder
                (async () => {
                    try {
                        await supabase
                            .from('profiles')
                            .update({ github_token: currentSession.provider_token })
                            .eq('id', currentSession.user.id);
                        localStorage.setItem('github_provider_token', currentSession.provider_token);
                    } catch (e) {
                        console.warn('[CyberGuard] Could not sync github token to DB:', e?.message);
                    }
                })();
            }

            // ── 4. Fetch repositories ──
            if (resolvedGithubToken) {
                setGithubToken(resolvedGithubToken);
                fetchRepos({ ...currentSession, _resolvedToken: resolvedGithubToken });
            }

            setProfileLoading(false);
            setLoading(false);

            // Silent payment recovery
            axios.post(`${BASE_URL}/api/payments/recover`, {}, {
                headers: { Authorization: `Bearer ${currentSession.access_token}` }
            }).catch(() => { });
        };

        initDashboard();

        const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
            if (newSession) {
                setSession(newSession);
                if (newSession.provider_token) {
                    setGithubToken(newSession.provider_token);
                    localStorage.setItem('github_provider_token', newSession.provider_token);
                    fetchRepos({ ...newSession, _resolvedToken: newSession.provider_token });
                    // Use async IIFE to avoid chaining .catch on the Supabase QueryBuilder
                    (async () => {
                        try {
                            await supabase
                                .from('profiles')
                                .update({ github_token: newSession.provider_token })
                                .eq('id', newSession.user.id);
                        } catch (e) {
                            console.warn('[CyberGuard] Could not sync new github token to DB:', e?.message);
                        }
                    })();
                }
            }
        });

        const handleSwitchTab = (e) => {
            if (e.detail) {
                setActiveTab(e.detail);
                setSelectedScan(null);
            }
        };
        window.addEventListener('switchTab', handleSwitchTab);

        return () => {
            authListener.subscription.unsubscribe();
            window.removeEventListener('switchTab', handleSwitchTab);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleLinkGitHub = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        try {
            console.log('[CyberGuard] Initiating GitHub Identity Link flow...');
            setProfileLoading(true);

            const { data, error } = await supabase.auth.linkIdentity({
                provider: 'github',
                options: {
                    scopes: 'repo',
                    redirectTo: window.location.origin + '/dashboard',
                    queryParams: { prompt: 'consent' }
                }
            });

            if (error) {
                if (error.message?.includes('Manual linking is disabled')) {
                    alert('SUPABASE_CONFIG_ERROR: Manual Identity Linking is disabled in your Supabase project.\n\nTo fix:\n1. Go to Supabase Dashboard > Authentication\n2. Settings > Configuration\n3. External Providers > ENABLE "Manual Linking"\n\nAfter enabling, try linking again.');
                    setProfileLoading(false);
                    return;
                }
                throw error;
            }

            if (data?.url) {
                console.log('[CyberGuard] Redirect URL generated:', data.url);
                window.location.href = data.url;
            } else {
                console.warn('[CyberGuard] No redirect URL returned from linkIdentity');
                setProfileLoading(false);
            }
        } catch (err) {
            console.error('[CyberGuard] GITHUB_LINK_CRITICAL_ERROR:', err);
            alert(`LINK_FAILED: ${err.message || 'Check terminal logs for trace.'}`);
            setProfileLoading(false);
        }
    };

    const handleRotateKey = async () => {
        if (!session) return;
        setIsRotating(true);
        try {
            const { data } = await axios.post(`${BASE_URL}/api/auth/rotate-key`, {}, {
                headers: { Authorization: `Bearer ${session.access_token}` }
            });
            if (data.apiKey) setApiKey(data.apiKey);
        } catch (e) {
            console.error('Failed to rotate API key:', e);
            const msg = e.response?.data?.error || 'Failed to rotate key.';
            alert(`PROTOCOL_ERROR: ${msg}`);
        } finally {
            setIsRotating(false);
        }
    };

    const startScan = async (url, isRescan = false) => {
        if (!url || scanning || !session) return;

        const userTier = session?.user?.user_metadata?.tier || 'free';
        const isGranularScan = selectedPaths && selectedPaths.length > 0;

        // Count limits based on target scope type (rescans bypass completely)
        const fullScansCount = scans.filter(s => !s.summary?.includes('[GRANULAR_SCAN]')).length;
        const granularScansCount = scans.filter(s => s.summary?.includes('[GRANULAR_SCAN]')).length;

        if (!isRescan) {
            if (userTier === 'free') {
                if (!isGranularScan && fullScansCount >= 3) {
                    alert('PROTOCOL_LIMIT: 3 Full Repo scan limit reached for Free Tier. You may RESCAN previously analyzed targets for free via Recent Scans.');
                    setIsUpgradeOpen(true);
                    return;
                }
                if (isGranularScan && granularScansCount >= 10) {
                    alert('PROTOCOL_LIMIT: 10 File/Folder scan limit reached for Free Tier.');
                    setIsUpgradeOpen(true);
                    return;
                }
            }
            // VIBECODER (pro) and COMMANDER (enterprise) are unlimited
        }

        setScanning(true);
        // Provide visual feedback if a granular scan is selected
        const isGranular = selectedPaths.length > 0;
        let totalCost = 0;

        let estimatedTimeSeconds = 0;

        if (isGranular) {
            totalCost = selectedPaths.reduce((acc, path) => {
                const item = repoTree?.find(i => i.path === path);
                return acc + (item?.type === 'tree' ? 6 : 2);
            }, 0);

            // roughly 1 second per individual file analysis for granular
            estimatedTimeSeconds = selectedPaths.length * 1.5;

            if (credits < totalCost) {
                alert(`INSUFFICIENT_CREDITS: This operation requires ${totalCost} credits. You have ${credits}.`);
                setScanning(false);
                setIsUpgradeOpen(true);
                return;
            }
        } else {
            // Roughly 1.5s per file for full exhaustive repo analysis
            const fileCount = repoTree?.length || 1500; // default large if mapping fails
            estimatedTimeSeconds = fileCount * 1.5;
        }

        const etaText = estimatedTimeSeconds > 60
            ? `(ETA: ~${Math.ceil(estimatedTimeSeconds / 60)} mins)`
            : `(ETA: ~${Math.ceil(estimatedTimeSeconds)} secs)`;

        setScanLog(['[INIT] Securing connection...', `[TARGET] ${url}${isGranular ? ` (Granular: ${selectedPaths.length} objects | Cost: ${totalCost}c)` : ' (Full Repo)'} ${etaText}`, '[TRAVERSAL] Mapping files...']);

        try {
            // Deduct credits if granular
            if (totalCost > 0) {
                await axios.post(`${BASE_URL}/api/scan/deduct-credits`, { amount: totalCost }, {
                    headers: { Authorization: `Bearer ${session.access_token}` }
                });
                setCredits(prev => prev - totalCost);
            }

            await axios.post(`${BASE_URL}/api/scan`, {
                repoUrl: url,
                selectedPaths: isGranular ? selectedPaths : null
            }, {
                headers: {
                    Authorization: `Bearer ${session.access_token}`,
                    'x-github-token': githubToken || localStorage.getItem('github_provider_token') || ''
                }
            });
            setScanLog(prev => [...prev, '[SUCCESS] Request accepted. AI analysis running in background...']);
            // Switch to history tab so user can see progress
            setActiveTab('history');
            // Poll until scan completes (server runs scan async, takes 1-5min for large repos)
            let pollCount = 0;
            const pollScans = async () => {
                await fetchScans(session);
                pollCount++;
                // Keep polling for up to 60 hours (21600 polls * 10s)
                if (pollCount < 21600) {
                    const latestData = await axios.get(`${BASE_URL}/api/scan/history`, {
                        headers: { Authorization: `Bearer ${session?.access_token}` }
                    }).then(r => r.data).catch(() => []);

                    const isScanning = latestData.some(s => s.status === 'scanning');
                    const isPending = latestData.some(s => s.status === 'pending');

                    if (isScanning || isPending) {
                        const stateStr = isPending ? 'Queued & Waiting in line...' : 'AI analysis in progress...';
                        setScanLog(prev => [...prev, `[POLLING] ${stateStr} (check #${pollCount})`]);
                        setTimeout(pollScans, 10000);
                    } else {
                        setScanLog(prev => [...prev, '[COMPLETE] Scan finished. Refreshing results...']);
                        fetchScans(session);
                    }
                } else {
                    setScanLog(prev => [...prev, '[SYSTEM] UI Polling timed out. Check back later in Recent Scans.']);
                }
            };
            setTimeout(pollScans, 2000);
        } catch (err) {
            const msg = err.response?.data?.error || err.message;
            setScanLog(prev => [...prev, `[ERROR] Scan failed: ${msg}`]);
            setTimeout(() => alert('Scan failed: ' + msg), 500);
        } finally {
            setTimeout(() => {
                setScanning(false);
                setRepoUrl('');
                setRepoTree(null);
                setSelectedPaths([]);
                setScanLog([]);
            }, 2500);
        }
    };

    const finalScanCost = useMemo(() => {
        if (!selectedPaths.length) return 0;
        return selectedPaths.reduce((acc, path) => {
            if (!Array.isArray(repoTree)) return acc;
            const item = repoTree.find(i => i.path === path);
            return acc + (item?.type === 'tree' ? 6 : 2);
        }, 0);
    }, [selectedPaths, repoTree]);

    const handleScan = (e) => {
        e.preventDefault();
        startScan(repoUrl);
    };

    const togglePath = (path) => {
        setSelectedPaths(prev =>
            prev.includes(path) ? prev.filter(p => p !== path) : [...prev, path]
        );
    };

    const handleAutoScan = () => {
        const undetected = repos.filter(repo => !scans.find(s => s.repo_url.includes(repo.name) && !s.summary?.includes('[GRANULAR_SCAN]')));
        if (undetected.length > 0) {
            const target = undetected[0];
            const url = target.html_url || `https://github.com/${target.full_name || target.name}`;
            setRepoUrl(url);
            setSelectedPaths([]); // Default to full scan for auto
            startScan(url);
        } else {
            alert('No new targets detected.');
        }
    };

    const handleFix = async (vulnId) => {
        const userTier = session?.user?.user_metadata?.tier || 'free';
        if (userTier === 'free') {
            alert('UPGRADE_REQUIRED: Auto-fix is a premium feature. Please upgrade to VIBECODER or COMMANDER.');
            setIsUpgradeOpen(true);
            return;
        }

        const githubToken = localStorage.getItem('github_provider_token');
        if (!githubToken) {
            alert('GITHUB_CLEARANCE_REQUIRED: Please re-link your GitHub account to authorize patches.');
            return;
        }

        setIsFixing(vulnId);
        try {
            setScanLog(prev => [...prev, `[PATCHING] Initializing CyberFix deployment...`]);

            const metadata = session?.user?.user_metadata || {};
            const gitName = metadata.git_name || metadata.username || session?.user?.email?.split('@')[0];
            const gitEmail = metadata.git_email || session?.user?.email;

            const { data } = await axios.post(`${BASE_URL}/api/scan/fix/${vulnId}`, {}, {
                headers: {
                    Authorization: `Bearer ${session.access_token}`,
                    'x-github-token': githubToken,
                    'x-git-name': gitName,
                    'x-git-email': gitEmail
                }
            });

            if (data.success) {
                setScanLog(prev => [...prev, `[SUCCESS] Patch deployed to GitHub main branch.`]);
                setFixedIds(prev => [...prev, vulnId]);
            }
        } catch (e) {
            console.error('Fix deployment failed:', e);
            const msg = e.response?.data?.error || 'Failed to deploy patch.';
            alert(`FIX_FAILED: ${msg}`);
            setScanLog(prev => [...prev, `[ERROR] Fix aborted: ${msg}`]);
        } finally {
            setIsFixing(null);
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        localStorage.removeItem('github_provider_token');
        window.location.href = '/';
    };

    const riskColor = (score) =>
        score > 70 ? 'text-red-400' : score > 40 ? 'text-orange-400' : 'text-green-400';
    const riskBg = (score) =>
        score > 70
            ? 'bg-red-500/10 border-red-500/30'
            : score > 40
                ? 'bg-orange-500/10 border-orange-500/30'
                : 'bg-green-500/10 border-green-500/30';

    // ── Loading gate ─────────────────────────────────────────
    if (loading) return (
        <div className="flex h-screen bg-[#060608] items-center justify-center">
            <div className="text-center space-y-4">
                <div className="flex items-center gap-2 justify-center mb-6">
                    <Shield className="w-6 h-6 text-cyber-orange" />
                    <span className="font-black font-mono tracking-wider text-sm">CYBER<span className="text-cyber-orange">GUARD</span></span>
                </div>
                <div className="w-10 h-10 border-2 border-cyber-orange border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-[11px] font-mono text-gray-500 uppercase tracking-widest">Verifying Clearance...</p>
            </div>
        </div>
    );

    // ── Main layout ───────────────────────────────────────────
    return (
        <div className="flex h-screen bg-[#060608] text-white overflow-hidden font-sans">
            {/* Subtle grid bg */}
            <div
                className="pointer-events-none fixed inset-0 opacity-[0.03]"
                style={{
                    backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
                    backgroundSize: '40px 40px'
                }}
            />

            <WelcomeModal
                onClose={() => setShowWelcome(false)}
                userEmail={session?.user?.email}
            />

            <RescanModal
                isOpen={isRescanOpen}
                onClose={() => setIsRescanOpen(false)}
                scans={scans}
                userTier={session?.user?.user_metadata?.tier || 'free'}
                totalScans={totalScans}
                onRescan={(url) => {
                    setRepoUrl(url);
                    startScan(url, true);
                }}
            />

            {/* ── LEFT SIDEBAR ─────────────────────────── */}
            <aside className="w-64 bg-[#0a0a0a] border-r border-white/5 flex flex-col h-full flex-shrink-0 relative z-10 transition-transform duration-300">
                <div className="p-6">
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 bg-black rounded border border-cyber-orange flex items-center justify-center group-hover:scale-110 transition-transform">
                            <span className="font-sans font-black text-cyber-orange text-lg leading-none">C</span>
                        </div>
                        <span className="font-mono font-bold text-white tracking-widest text-sm">CYBER<span className="text-cyber-orange">GUARD</span></span>
                    </Link>
                </div>

                {/* User */}
                <div className="px-4 py-4 border-b border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-cyber-orange/20 border border-cyber-orange/40 flex items-center justify-center">
                            <User className="w-4 h-4 text-cyber-orange" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-bold truncate">
                                {session?.user?.email?.split('@')[0] || 'Agent'}
                            </p>
                            <p className="text-[10px] text-gray-500 font-mono uppercase">
                                {userTier === 'free' ? 'Operative' :
                                    userTier === 'pro' ? 'Vibecoder' :
                                        'Commander'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Nav */}
                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                    {[
                        { icon: <Terminal className="w-4 h-4" />, label: 'Scan Target', id: 'scan' },
                        { icon: <Activity className="w-4 h-4" />, label: 'Scan History', id: 'history' },
                        { icon: <Settings className="w-4 h-4" />, label: 'API Access', id: 'api' },

                        { icon: <Monitor className="w-4 h-4" />, label: 'IDE Extension', id: 'extension' },
                        { icon: <User className="w-4 h-4" />, label: 'Account Settings', id: 'account' },
                    ].map(item => (
                        <button
                            key={item.id}
                            onClick={() => {
                                setActiveTab(item.id);
                                setSelectedScan(null);
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === item.id && !selectedScan
                                ? 'bg-cyber-orange/15 text-cyber-orange border border-cyber-orange/20'
                                : 'text-gray-500 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            {item.icon}
                            {item.label}
                        </button>
                    ))}

                    <div className="pt-4 pb-1">
                        <p className="text-[9px] font-mono text-gray-600 uppercase px-3 tracking-widest mb-2">
                            Session Management
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-500 hover:text-red-400 hover:bg-red-500/5 transition-all transition-all"
                    >
                        <LogOut className="w-4 h-4" />
                        Disconnect Agent
                    </button>
                </nav>

                <div className="px-4 py-4 border-t border-white/5">
                    <div className="grid grid-cols-1 gap-2 mb-3">
                        <StatBadge label="Protocol Scans" value={totalScans} />
                        <div className="grid grid-cols-2 gap-2">
                            <StatBadge label="Credits" value={credits} color="text-cyber-orange" />
                            <StatBadge label="Critical" value={criticalScans} color="text-red-400" />
                        </div>
                    </div>
                </div>
            </aside>

            {/* ── CENTER PANEL ─────────────────────────── */}
            <main className="flex-1 flex flex-col overflow-hidden min-w-0">
                {/* Topbar */}
                <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-black/20 backdrop-blur-sm flex-shrink-0">
                    <div>
                        <h1 className="text-lg font-black tracking-tight">Command Center</h1>
                        <p className="text-[11px] font-mono text-gray-500">
                            SYS_STATUS:{' '}
                            <span className="text-green-400">OPERATIONAL</span> · AGENT:{' '}
                            <span className="text-white">{session?.user?.user_metadata?.username || session?.user?.email}</span>
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                        <span className="text-[10px] font-mono text-gray-500 uppercase">Live</span>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 scrollbar-thin scrollbar-thumb-white/5 relative">
                    <AnimatePresence mode="wait">
                        {/* ── DOSSIER VIEW (Overrides tabs if active) ──────────────── */}
                        {dossierLoading ? (
                            <motion.div
                                key="dossier-loading"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center justify-center h-96"
                            >
                                <div className="text-center space-y-4">
                                    <div className="w-10 h-10 border-2 border-cyber-orange border-t-transparent rounded-full animate-spin mx-auto" />
                                    <p className="text-[11px] font-mono text-gray-500 uppercase tracking-widest">Fetching Intel Dossier...</p>
                                </div>
                            </motion.div>
                        ) : selectedScan ? (
                            <RepoDossier
                                key="dossier"
                                scan={selectedScan}
                                onBack={() => setSelectedScan(null)}
                                onFix={handleFix}
                                isFixing={isFixing}
                                fixedIds={fixedIds}
                                session={session}
                            />
                        ) : (
                            <>

                                {/* ── SCAN TAB ──────────────────────────── */}
                                {activeTab === 'scan' && (
                                    <motion.div
                                        key="scan"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="space-y-4"
                                    >
                                        <div className="max-w-4xl mx-auto">
                                            {/* Target Input & Detection */}
                                            <div className="rounded-xl border border-white/8 bg-white/[0.03] flex flex-col h-[500px]">
                                                {/* Sticky UI Header */}
                                                <div className="p-5 border-b border-white/5 bg-black/20 flex-shrink-0 sticky top-0 z-20 backdrop-blur-md rounded-t-xl">
                                                    <h2 className="text-xs font-mono text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                                        <Terminal className="w-3.5 h-3.5 text-cyber-orange" />
                                                        Target Selection
                                                    </h2>

                                                    <div className="flex gap-2">
                                                        <div className="flex-1 flex items-center gap-2 bg-black/50 border border-white/8 rounded-lg px-3 focus-within:border-cyber-orange/50 transition-colors">
                                                            <Search className="w-3.5 h-3.5 text-gray-600 flex-shrink-0" />
                                                            <input
                                                                type="text"
                                                                value={repoUrl}
                                                                onChange={e => setRepoUrl(e.target.value)}
                                                                placeholder="https://github.com/any/repo"
                                                                className="w-full bg-transparent py-3 text-sm text-white placeholder-gray-600 font-mono focus:outline-none"
                                                            />
                                                            {repoUrl && (
                                                                <button onClick={() => setRepoUrl('')} className="text-gray-600 hover:text-white transition-colors">
                                                                    <X className="w-3.5 h-3.5" />
                                                                </button>
                                                            )}
                                                        </div>
                                                        <button
                                                            onClick={handleScan}
                                                            disabled={!repoUrl || scanning}
                                                            className={`px-5 py-3 rounded-lg font-black text-sm transition-all flex items-center gap-2 border border-transparent ${!repoUrl || scanning
                                                                ? 'bg-white/5 text-gray-600 cursor-not-allowed'
                                                                : 'bg-cyber-orange text-black hover:bg-black hover:border-cyber-orange hover:text-cyber-orange'
                                                                }`}
                                                        >
                                                            {scanning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                                                            {scanning ? 'Analyzing' : selectedPaths.length > 0 ? `Scan Selection (${finalScanCost}c)` : 'Full Scan'}
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="flex-1 overflow-y-auto p-5 scrollbar-thin scrollbar-thumb-white/5">
                                                    {scanning ? (
                                                        <div className="flex flex-col gap-4 h-full">
                                                            {/* Top: Terminal Logs */}
                                                            <div className="flex-1 bg-black rounded-lg border border-white/10 p-4 font-mono text-xs flex flex-col gap-2 scrollbar-thin scrollbar-thumb-white/10 min-h-[250px] overflow-y-auto">
                                                                {scanLog.map((log, index) => (
                                                                    <motion.div
                                                                        key={index}
                                                                        initial={{ opacity: 0, x: -5 }}
                                                                        animate={{ opacity: 1, x: 0 }}
                                                                        className={`${log.includes('[ERROR]') ? 'text-red-400' :
                                                                            log.includes('[SUCCESS]') ? 'text-green-400' :
                                                                                log.includes('[ANALYZING]') ? 'text-gray-400' : 'text-cyber-orange'
                                                                            }`}
                                                                    >
                                                                        {log}
                                                                    </motion.div>
                                                                ))}
                                                                <div className="text-cyber-orange animate-pulse">_</div>
                                                            </div>

                                                            {/* Bottom: CyberFix Intelligence Pad */}
                                                            <div className="h-48 bg-white/[0.02] rounded-lg border border-white/10 p-5 flex flex-col items-center justify-center text-center relative overflow-hidden group flex-shrink-0">
                                                                <div className="absolute inset-0 bg-cyber-orange/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                                                <div className="relative z-10 w-full max-w-lg">
                                                                    <div className="flex items-center justify-center gap-3 mb-3">
                                                                        <Zap className="w-6 h-6 text-cyber-orange animate-pulse" />
                                                                        <h3 className="text-xs font-mono font-bold text-white uppercase tracking-widest">CyberFix Intelligence Active</h3>
                                                                    </div>
                                                                    <p className="text-[10px] text-gray-500 font-mono leading-relaxed mb-4">
                                                                        AI-Powered Remediation Engine identifying patches for detected vulnerabilities in real-time.
                                                                    </p>

                                                                    <div className="space-y-3 w-full">
                                                                        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                                                            <motion.div
                                                                                className="h-full bg-cyber-orange shadow-[0_0_10px_rgba(255,165,0,0.5)]"
                                                                                animate={{ x: ['-100%', '100%'] }}
                                                                                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                                                                            />
                                                                        </div>
                                                                        <div className="flex justify-between text-[9px] font-mono text-gray-600 uppercase tracking-tighter">
                                                                            <span>Vulnerability Cross-Reference</span>
                                                                            <span>Heuristic Analysis In Progress</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-6">
                                                            {/* Auto-Detected List - Filtered */}
                                                            {reposLoading ? (
                                                                <LoadingSpinner message="Scanning network for targets..." />
                                                            ) : repos.length > 0 ? (
                                                                <>
                                                                    <div className="space-y-4">
                                                                        <div>
                                                                            <p className="text-[10px] font-mono text-gray-500 uppercase mb-2">
                                                                                Detected Repositories ({repos.filter(r => !scans.find(s => s.repo_url.includes(r.name) && !s.summary?.includes('[GRANULAR_SCAN]'))).length})
                                                                            </p>
                                                                            <div className="grid grid-cols-1 gap-2">
                                                                                {repos
                                                                                    .filter(repo => !scans.find(s => s.repo_url.includes(repo.name) && !s.summary?.includes('[GRANULAR_SCAN]')))
                                                                                    .map(repo => {
                                                                                        const isSelected = repoUrl === (repo.html_url || `https://github.com/${repo.full_name || repo.name}`);
                                                                                        return (
                                                                                            <div key={repo.id} className="flex flex-col gap-2">
                                                                                                <button
                                                                                                    onClick={() => {
                                                                                                        const url = repo.html_url || `https://github.com/${repo.full_name || repo.name}`;
                                                                                                        setRepoUrl(url);
                                                                                                        if (!isSelected) {
                                                                                                            fetchRepoTree(url, githubToken || localStorage.getItem('github_provider_token'));
                                                                                                        }
                                                                                                    }}
                                                                                                    className={`flex items-center justify-between p-3 rounded-lg border text-left transition-all ${isSelected
                                                                                                        ? 'border-cyber-orange/50 bg-cyber-orange/10 text-white'
                                                                                                        : 'border-white/5 hover:border-white/15 text-gray-400 hover:text-white'
                                                                                                        }`}
                                                                                                >
                                                                                                    <div className="flex flex-col gap-1 min-w-0">
                                                                                                        <div className="flex items-center gap-2">
                                                                                                            <Github className="w-3.5 h-3.5 flex-shrink-0" />
                                                                                                            <span className="font-mono text-xs truncate">{repo.name}</span>
                                                                                                            {repo.private && <Lock className="w-3 h-3 text-red-400 flex-shrink-0" />}
                                                                                                        </div>
                                                                                                        <span className="text-[9px] text-gray-500 font-mono hidden group-hover:block ml-5">Click to view/select folders for scanning</span>
                                                                                                    </div>
                                                                                                    <span className="text-[10px] text-gray-600 flex-shrink-0 ml-2">{repo.language}</span>
                                                                                                </button>

                                                                                                {/* File Tree Selection UI */}
                                                                                                <AnimatePresence>
                                                                                                    {isSelected && (
                                                                                                        <motion.div
                                                                                                            initial={{ opacity: 0, height: 0 }}
                                                                                                            animate={{ opacity: 1, height: 'auto' }}
                                                                                                            exit={{ opacity: 0, height: 0 }}
                                                                                                            className="pl-4 pr-2 overflow-hidden"
                                                                                                        >
                                                                                                            {treeLoading ? (
                                                                                                                <div className="flex items-center gap-2 text-xs font-mono text-gray-500 py-2">
                                                                                                                    <RefreshCw className="w-3 h-3 animate-spin" /> Fetching structure...
                                                                                                                </div>
                                                                                                            ) : repoTree ? (
                                                                                                                <FileTree
                                                                                                                    flatTree={repoTree}
                                                                                                                    selectedPaths={selectedPaths}
                                                                                                                    onTogglePath={togglePath}
                                                                                                                    onClear={() => setSelectedPaths([])}
                                                                                                                />
                                                                                                            ) : (
                                                                                                                <div className="text-[10px] font-mono text-gray-500 py-1">Scope details unavailable. Full scan will be performed.</div>
                                                                                                            )}
                                                                                                        </motion.div>
                                                                                                    )}
                                                                                                </AnimatePresence>
                                                                                            </div>
                                                                                        );
                                                                                    })}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    {repos.filter(r => !scans.find(s => s.repo_url.includes(r.name))).length === 0 && (
                                                                        <div className="text-center py-10">
                                                                            <p className="text-xs font-mono text-gray-600">NO_NEW_TARGETS_DETECTED</p>
                                                                        </div>
                                                                    )}
                                                                </>
                                                            ) : profileLoading ? (
                                                                <LoadingSpinner message="Verifying repository clearance..." />
                                                            ) : !session?.provider_token && !githubToken ? (
                                                                <div className="p-8 rounded-lg border border-white/5 bg-white/[0.01] text-center">
                                                                    <Github className="w-8 h-8 text-gray-700 mx-auto mb-3" />
                                                                    <p className="text-xs text-gray-500 font-mono mb-4">Integrate GitHub to auto-detect target repositories</p>
                                                                    {session?.user?.identities?.find(id => id.provider === 'github') ? (
                                                                        <>
                                                                            <p className="text-xs text-cyber-orange font-bold font-mono mb-4 italic">IDENTITY_LINKED: AWAITING_TOKEN_SYNC</p>
                                                                            <button
                                                                                onClick={() => supabase.auth.signInWithOAuth({ provider: 'github', options: { scopes: 'repo', redirectTo: window.location.origin + '/dashboard', queryParams: { prompt: 'consent' } } })}
                                                                                className="px-6 py-2.5 bg-cyber-orange/10 hover:bg-cyber-orange/20 rounded-lg text-xs font-bold transition-all border border-cyber-orange/20 text-cyber-orange"
                                                                            >
                                                                                Sync Repositories Now →
                                                                            </button>
                                                                        </>
                                                                    ) : (
                                                                        <button
                                                                            onClick={handleLinkGitHub}
                                                                            className="px-6 py-2.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold transition-all border border-white/10"
                                                                        >
                                                                            Link Repository Source →
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <div className="text-center py-10">
                                                                    <p className="text-xs font-mono text-gray-600">AWAITING_GITHUB_SYNC...</p>
                                                                </div>
                                                            )}

                                                            {/* CyberFix Grid at Bottom */}
                                                            {latestScan && (
                                                                <div className="pt-8 border-t border-white/5">
                                                                    <div className="flex items-center gap-2 mb-4">
                                                                        <Zap className="w-4 h-4 text-cyber-orange" />
                                                                        <h3 className="text-[10px] font-black font-mono text-white uppercase tracking-[0.2em]">Latest_Scan_Results</h3>
                                                                    </div>
                                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                        <div className="bg-cyber-orange/5 border border-cyber-orange/20 rounded-xl p-5 relative overflow-hidden group">
                                                                            <div className="absolute top-0 left-0 w-1 h-full bg-cyber-orange group-hover:w-full transition-all opacity-10" />
                                                                            <div className="relative z-10">
                                                                                <div className="flex items-baseline gap-2 mb-2">
                                                                                    <span className={`text-4xl font-black font-mono ${riskColor(latestScan.risk_score)}`}>{latestScan.risk_score}</span>
                                                                                    <span className="text-[10px] font-mono text-gray-500 uppercase tracking-tighter">Threat Level</span>
                                                                                </div>
                                                                                <p className="text-[10px] text-gray-400 font-mono leading-relaxed truncate mb-4">
                                                                                    TARGET: <span className="text-white">{latestScan.repo_url?.split('/').pop()}</span>
                                                                                </p>
                                                                                <button
                                                                                    onClick={() => fetchScanDetails(latestScan)}
                                                                                    className="w-full py-2 bg-cyber-orange text-black font-black font-mono text-[10px] rounded hover:bg-white transition-all uppercase"
                                                                                >
                                                                                    Explore Dossier →
                                                                                </button>
                                                                            </div>
                                                                        </div>

                                                                        <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5">
                                                                            <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
                                                                                <h4 className="text-[10px] font-bold text-gray-500 uppercase font-mono">Top Fixes</h4>
                                                                                <Zap className="w-3 h-3 text-cyber-orange" />
                                                                            </div>
                                                                            <div className="space-y-2 max-h-[100px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10">
                                                                                {latestScan.vulnerabilities?.slice(0, 3).map((v, i) => (
                                                                                    <div key={i} className="flex items-center justify-between p-2 rounded bg-black/40 border border-white/5">
                                                                                        <div className="min-w-0 pr-2">
                                                                                            <p className="text-[9px] font-bold text-white truncate">{v.type || 'Vulnerability'}</p>
                                                                                            <p className="text-[8px] text-gray-500 font-mono">FILE: {v.file_path?.split('/').pop()}</p>
                                                                                        </div>
                                                                                        <button
                                                                                            onClick={() => handleFix(v.id || i)}
                                                                                            disabled={isFixing === (v.id || i) || fixedIds.includes(v.id || i)}
                                                                                            className={`text-[8px] font-bold px-2 py-1 rounded transition-all flex-shrink-0 ${fixedIds.includes(v.id || i) ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                                                                                                'bg-cyber-orange/10 text-cyber-orange border border-cyber-orange/30 hover:bg-cyber-orange hover:text-black'
                                                                                                }`}
                                                                                        >
                                                                                            {fixedIds.includes(v.id || i) ? 'FIXED' : 'PATCH'}
                                                                                        </button>
                                                                                    </div>
                                                                                ))}
                                                                                {(!latestScan.vulnerabilities || latestScan.vulnerabilities.length === 0) && (
                                                                                    <p className="text-center py-4 text-[10px] font-mono text-gray-600">NO_ACTIONS_REQUIRED</p>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}

                                {/* ── HISTORY TAB ───────────────────────── */}
                                {activeTab === 'history' && (
                                    <motion.div
                                        key="history"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="space-y-3"
                                    >
                                        <h2 className="text-xs font-mono text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                            <Activity className="w-3.5 h-3.5 text-cyber-orange" />
                                            Scan History Log
                                        </h2>

                                        {scansLoading ? (
                                            <LoadingSpinner message="Fetching scan records..." />
                                        ) : scans.length === 0 ? (
                                            <div className="text-center py-20">
                                                <Shield className="w-10 h-10 text-gray-700 mx-auto mb-3" />
                                                <p className="text-gray-600 font-mono text-sm">
                                                    NO_DATA_FOUND — INITIATE FIRST SCAN
                                                </p>
                                            </div>
                                        ) : scans.map((scan, i) => (
                                            <motion.button
                                                key={scan.id}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: i * 0.05 }}
                                                onClick={() => fetchScanDetails(scan)}
                                                className={`w-full text-left rounded-xl border p-4 transition-all ${selectedScan?.id === scan.id
                                                    ? 'border-cyber-orange/30 bg-cyber-orange/5'
                                                    : 'border-white/5 hover:border-white/15 bg-white/[0.02]'
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <div className={`p-2 rounded-lg border ${riskBg(scan.risk_score)} flex-shrink-0`}>
                                                            {scan.risk_score > 50
                                                                ? <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                                                                : <CheckCircle className="w-3.5 h-3.5 text-green-400" />}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="font-mono text-sm font-bold truncate">
                                                                {scan.repo_url?.replace('https://github.com/', '')}
                                                            </p>
                                                            <p className="text-[10px] text-gray-500 font-mono">
                                                                {new Date(scan.created_at).toLocaleString()}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-3 flex-shrink-0 ml-2">
                                                        <span className={`text-xl font-black font-mono ${riskColor(scan.risk_score)}`}>
                                                            {scan.risk_score}
                                                        </span>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setRepoUrl(scan.repo_url); startScan(scan.repo_url, true); }}
                                                            className="text-[9px] font-mono px-2 py-1 border border-white/10 hover:border-cyber-orange/50 hover:text-cyber-orange rounded transition-all"
                                                            title="Rescan this repo"
                                                        >
                                                            RE-SCAN
                                                        </button>
                                                        <ChevronRight className="w-4 h-4 text-gray-600 transition-transform group-hover:translate-x-1" />
                                                    </div>
                                                </div>
                                            </motion.button>
                                        ))}
                                    </motion.div>
                                )}

                                {activeTab === 'api' && (
                                    <motion.div
                                        key="api"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                    >
                                        <ApiTab apiKey={apiKey} onRotate={handleRotateKey} isRotating={isRotating} />
                                    </motion.div>
                                )}



                                {/* ── EXTENSION TAB ──────────────────── */}
                                {activeTab === 'extension' && (
                                    <motion.div
                                        key="extension"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                    >
                                        <ExtensionTab />
                                    </motion.div>
                                )}

                                {/* ── ACCOUNT TAB ──────────────────── */}
                                {activeTab === 'account' && (
                                    <motion.div
                                        key="account"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                    >
                                        <AccountTab
                                            session={session}
                                            onUpgrade={() => setIsUpgradeOpen(true)}
                                            baseUrl={BASE_URL}
                                            githubToken={githubToken}
                                            onLinkGitHub={handleLinkGitHub}
                                            credits={credits}
                                            tier={userTier}
                                        />
                                    </motion.div>
                                )}

                            </>
                        )}
                    </AnimatePresence>
                </div>
            </main>



            {/* Upgrade Modal */}
            <AnimatePresence>
                {isUpgradeOpen && (
                    <UpgradeModal
                        onClose={() => setIsUpgradeOpen(false)}
                        userEmail={session?.user?.email}
                        currentTier={userTier}
                        session={session}
                        expiryDate={expiryDate}
                    />
                )}
            </AnimatePresence>

            {/* ── RIGHT PANEL ──────────────────────────── */}
            <aside className="w-72 flex-shrink-0 flex flex-col border-l border-white/5 bg-black/30 backdrop-blur-xl overflow-y-auto z-10 scrollbar-thin scrollbar-thumb-white/5">
                <div className="px-5 py-4 border-b border-white/5 flex-shrink-0">
                    <p className="text-xs font-mono text-gray-500 uppercase tracking-widest flex items-center gap-2">
                        <BarChart2 className="w-3.5 h-3.5 text-cyber-orange" />
                        Intel Overview
                    </p>
                </div>

                <div className="p-5 space-y-5 flex-1">
                    {/* Latest scan */}
                    {!scansLoading && latestScan && (
                        <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4 space-y-3">
                            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Latest Scan</p>
                            <p className="text-xs font-mono text-white truncate">
                                {latestScan.repo_url?.replace('https://github.com/', '')}
                            </p>
                            <div className={`text-[10px] font-mono px-2 py-1 rounded border w-fit ${latestScan.status === 'completed'
                                ? 'border-green-500/30 text-green-400'
                                : latestScan.status === 'failed'
                                    ? 'border-red-500/30 text-red-400'
                                    : 'border-blue-500/30 text-blue-400'
                                }`}>
                                {latestScan.status?.toUpperCase()}
                            </div>
                            {latestScan.summary && (
                                <p className="text-[10px] text-gray-500 font-mono leading-relaxed">
                                    {latestScan.summary}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Quick Actions */}
                    <div className="space-y-2">
                        <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Quick Actions</p>
                        {[
                            {
                                icon: <RefreshCw className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />,
                                label: scanning ? 'Scan In Progress' : 'Initiate Auto Scan',
                                action: handleAutoScan,
                                disabled: scanning,
                                highlight: true
                            },
                            {
                                icon: <Github className="w-3.5 h-3.5" />,
                                label: session?.provider_token ? 'GitHub: Connected' : 'Link GitHub Account',
                                action: handleLinkGitHub,
                                disabled: !!session?.provider_token
                            },
                            {
                                icon: <BookOpen className="w-3.5 h-3.5" />,
                                label: 'Project Documentation',
                                action: () => window.open('/docs', '_blank')
                            },
                            {
                                icon: <Settings className="w-3.5 h-3.5" />,
                                label: 'API Reference',
                                action: () => window.open('/api-docs', '_blank')
                            },
                        ].map((action, i) => (
                            <button
                                key={i}
                                onClick={action.action}
                                disabled={action.disabled}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border text-xs text-left transition-all ${action.disabled && !action.highlight
                                    ? 'text-green-400 cursor-default border-white/5'
                                    : action.highlight
                                        ? 'bg-cyber-orange/10 border-cyber-orange/30 text-cyber-orange hover:bg-cyber-orange/20'
                                        : 'border-white/5 text-gray-400 hover:text-white hover:border-white/15 hover:bg-white/5'
                                    }`}
                            >
                                <span className={`${action.highlight ? 'text-cyber-orange' : 'text-cyber-orange'} flex-shrink-0`}>{action.icon}</span>
                                {action.label}
                                {!action.disabled && <ChevronRight className="w-3 h-3 ml-auto opacity-50" />}
                            </button>
                        ))}
                    </div>

                    {/* Upgrade CTA */}
                    <div className="rounded-xl border border-cyber-orange/20 bg-cyber-orange/5 p-4">
                        <p className="text-xs font-black text-cyber-orange mb-1">UPGRADE TO PRO</p>
                        <p className="text-[10px] text-gray-400 leading-relaxed mb-3">
                            Unlock unlimited scans, AI auto-fix, and priority threat intelligence.
                        </p>
                        <button
                            onClick={() => setIsUpgradeOpen(true)}
                            className="inline-block text-[11px] font-black bg-cyber-orange text-black px-3 py-1.5 rounded-lg hover:bg-white transition-colors"
                        >
                            View Plans →
                        </button>
                    </div>
                </div>
            </aside >
        </div >
    );
};

export default Dashboard;
