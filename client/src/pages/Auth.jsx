import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate, useLocation } from 'react-router-dom';
import GlassCard from '../components/ui/GlassCard';
import { Shield, User, Mail, Lock, Eye, EyeOff, Check } from 'lucide-react';
import { useEffect } from 'react';

const Auth = () => {
    const location = useLocation();
    const [loading, setLoading] = useState(false);
    const [signupSuccess, setSignupSuccess] = useState(false);
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [fullName, setFullName] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showEmail, setShowEmail] = useState(false);
    const [isSignUp, setIsSignUp] = useState(location.pathname === '/signup');
    const navigate = useNavigate();

    // Calculate password strength (0-4)
    const calculateStrength = (pwd) => {
        let score = 0;
        if (!pwd) return score;
        if (pwd.length > 7) score += 1;
        if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
        if (/\d/.test(pwd)) score += 1;
        if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
        return score;
    };

    const strengthScore = calculateStrength(password);
    const strengthConfig = {
        0: { label: 'VERY WEAK', color: 'bg-red-500', width: 'w-[10%]' },
        1: { label: 'WEAK', color: 'bg-orange-500', width: 'w-1/4' },
        2: { label: 'FAIR', color: 'bg-yellow-500', width: 'w-1/2' },
        3: { label: 'GOOD', color: 'bg-blue-400', width: 'w-3/4' },
        4: { label: 'STRONG', color: 'bg-green-500', width: 'w-full' }
    };
    const currentStrength = strengthConfig[strengthScore];

    // Synchronize mode with URL path
    useEffect(() => {
        setIsSignUp(location.pathname === '/signup');
        setSignupSuccess(false);
    }, [location.pathname]);

    const handleAuth = async (e) => {
        e.preventDefault();

        if (isSignUp && password !== confirmPassword) {
            alert('ACCESS DENIED: Passwords do not match.');
            return;
        }

        setLoading(true);

        try {
            if (isSignUp) {
                // Call our secure backend instead of Supabase directly for signup
                const API_BASE = window.location.hostname === 'localhost' ? 'http://localhost:3000' : '';
                const response = await fetch(`${API_BASE}/api/auth/signup`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email,
                        password,
                        username,
                        fullName
                    })
                });

                // Safe parsing: check if response is JSON
                const contentType = response.headers.get('content-type');
                let data;
                if (contentType && contentType.includes('application/json')) {
                    data = await response.json();
                } else {
                    const text = await response.text();
                    throw new Error(text.substring(0, 50) || 'Tactical signup failure (Non-JSON response)');
                }

                if (!response.ok) {
                    throw new Error(data.error || 'Tactical signup failure');
                }

                setSignupSuccess(true);
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password
                });
                if (error) throw error;
                navigate('/dashboard');
            }
        } catch (error) {
            console.error('Auth Error Details:', error);
            alert(`Authentication Error: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    if (signupSuccess) {
        return (
            <div className="min-h-screen flex items-center justify-center relative p-6">
                <GlassCard className="w-full max-w-lg relative z-10 border-cyber-orange/40 text-center p-12">
                    <Mail className="w-16 h-16 text-cyber-orange mx-auto mb-6 animate-pulse" />
                    <h2 className="text-3xl font-mono font-bold mb-4 text-white uppercase tracking-tighter">
                        TRANSMISSION SENT
                    </h2>
                    <div className="space-y-4 mb-10 text-gray-400 font-light leading-relaxed">
                        <p>
                            A secure identity verification link has been dispatched to:
                        </p>
                        <p className="font-mono text-white bg-white/5 py-2 px-4 inline-block border border-white/10">
                            {email}
                        </p>
                        <p className="text-sm border-t border-white/5 pt-4 mt-4">
                            Please check the inbox of the email address provided above to verify your clearance. Check your spam folder if the transmission is not visible.
                        </p>
                    </div>
                </GlassCard>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center relative p-6">
            <GlassCard className="w-full max-w-lg relative z-10 border-cyber-orange/20 my-10">
                <div className="mb-8 text-center">
                    <Shield className="w-12 h-12 text-cyber-orange mx-auto mb-4" />
                    <h2 className="text-3xl font-mono font-bold mb-2 text-white uppercase tracking-tighter">
                        {isSignUp ? 'SIGN UP' : 'LOG IN'}
                    </h2>
                    <p className="text-gray-400 font-light text-sm">
                        {isSignUp ? 'Create your account to start securing your code' : 'Enter your credentials to access the platform'}
                    </p>
                </div>

                <form onSubmit={handleAuth} className="space-y-5">
                    {isSignUp && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-[10px] font-mono text-cyber-orange mb-2 flex items-center gap-2">
                                    <User className="w-3 h-3" /> FULL NAME
                                </label>
                                <input
                                    type="text"
                                    placeholder="John Doe"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full bg-black/50 border border-cyber-gray p-3 text-white text-sm focus:border-cyber-orange focus:outline-none transition-colors rounded font-mono"
                                    required={isSignUp}
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-mono text-cyber-orange mb-2 flex items-center gap-2">
                                    <Shield className="w-3 h-3" /> USERNAME
                                </label>
                                <input
                                    type="text"
                                    placeholder="johndoe123"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full bg-black/50 border border-cyber-gray p-3 text-white text-sm focus:border-cyber-orange focus:outline-none transition-colors rounded font-mono"
                                    required={isSignUp}
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-[10px] font-mono text-cyber-orange mb-2 flex items-center gap-2">
                            <Mail className="w-3 h-3" /> EMAIL ADDRESS
                        </label>
                        <div className="relative">
                            <input
                                type="email"
                                placeholder="john@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className={`w-full bg-black/50 border border-cyber-gray p-3 pr-10 text-white text-sm focus:border-cyber-orange focus:outline-none transition-colors rounded font-mono ${!showEmail ? 'masked-input' : ''}`}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowEmail(!showEmail)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                                tabIndex={-1}
                            >
                                {showEmail ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    <div className={isSignUp ? "grid grid-cols-1 md:grid-cols-2 gap-5" : "space-y-5"}>
                        <div>
                            <label className="block text-[10px] font-mono text-cyber-orange mb-2 flex items-center justify-between">
                                <span className="flex items-center gap-2"><Lock className="w-3 h-3" /> PASSWORD</span>
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-black/50 border border-cyber-gray p-3 pr-10 text-white text-sm focus:border-cyber-orange focus:outline-none transition-colors rounded font-mono"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>

                            {/* Password Strength Meter (Signup Only) */}
                            {isSignUp && password.length > 0 && (
                                <div className="mt-2 space-y-1">
                                    <div className="flex justify-between items-center text-[9px] font-mono">
                                        <span className="text-gray-500 uppercase">SECURITY STATUS:</span>
                                        <span className={currentStrength.color.replace('bg-', 'text-')}>{currentStrength.label}</span>
                                    </div>
                                    <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full transition-all duration-300 ${currentStrength.color} ${currentStrength.width}`}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                        {isSignUp && (
                            <div>
                                <label className="block text-[10px] font-mono text-cyber-orange mb-2 flex items-center gap-2">
                                    <Lock className="w-3 h-3" /> CONFIRM PASSWORD
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full bg-black/50 border border-cyber-gray p-3 pr-10 text-white text-sm focus:border-cyber-orange focus:outline-none transition-colors rounded font-mono"
                                        required={isSignUp}
                                    />
                                    {confirmPassword.length > 0 && (
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                            {password === confirmPassword ? (
                                                <Check className="w-4 h-4 text-green-500" />
                                            ) : (
                                                <span className="text-red-500 text-xs font-mono font-bold">X</span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <button
                        className="w-full bg-white text-black font-black py-4 mt-4 hover:bg-cyber-orange transition-all duration-300 rounded uppercase tracking-widest text-sm"
                        disabled={loading}
                    >
                        {loading ? 'PROCESSING...' : (isSignUp ? 'SIGN UP' : 'LOG IN')}
                    </button>
                </form>

                <div className="mt-8 text-center border-t border-gray-800 pt-6">
                    <button
                        onClick={() => navigate(isSignUp ? '/login' : '/signup')}
                        className="text-gray-500 hover:text-white text-xs font-mono transition-colors uppercase tracking-wider"
                    >
                        {isSignUp ? 'Already have an account? Log In' : 'Don\'t have an account? Sign Up'}
                    </button>
                </div>
            </GlassCard>
        </div>
    );
};

export default Auth;
