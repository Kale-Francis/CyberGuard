import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Check, Loader2, Zap, Shield, Crown } from 'lucide-react';
import { usePaystackPayment } from 'react-paystack';
import axios from 'axios';

const BASE_URL = import.meta.env.PROD ? '' : 'http://localhost:3000';

const UpgradeModal = ({ onClose, userEmail, currentTier = 'free', session, expiryDate }) => {
    const [loading, setLoading] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState(null);

    const plans = [
        {
            id: 'free',
            name: 'OPERATIVE',
            price: '0',
            cents: 0,
            description: 'For independent hackers and hobbyists.',
            features: ['3 Public Repository Scans/mo', 'Community Threat Database', 'Manual Security Patches'],
            icon: <Zap className="w-5 h-5 text-gray-400" />,
            cta: 'CURRENT_PLAN',
            disabled: true
        },
        {
            id: 'pro',
            name: 'VIBECODER',
            price: '24.99',
            cents: 2499,
            description: 'Essential security for professional developers.',
            features: ['Unlimited Repository Scans', 'AI-Powered Auto-Fixes', 'Vulnerability Tracking', 'Standard Support'],
            icon: <Shield className="w-5 h-5 text-cyber-orange" />,
            cta: 'UPGRADE_NOW',
            popular: true
        },
        {
            id: 'enterprise',
            name: 'COMMANDER',
            price: '99',
            cents: 9900,
            description: 'Elite security for professional developers & organizations.',
            features: ['Unlimited Repository Scans', 'AI-Powered Auto-Fixes', 'Private Repo Support', 'Priority Analysis Queue'],
            icon: <Crown className="w-5 h-5 text-purple-400" />,
            cta: 'UPGRADE_NOW'
        }
    ];

    // Convert USD display price to KES for merchant account (Assuming 130 KES/USD)
    const getMerchantAmount = (plan) => {
        if (!plan) return 324870; // Default to Vibecoder ($24.99)
        if (plan.id === 'pro') return 324870;          // $24.99 -> approx KES 3,248.70 (cents: 324870)
        if (plan.id === 'enterprise') return 1287000; // $99 -> KES 12,870
        return plan.cents;
    };

    // Generate a stable reference for this payment attempt
    const generateRef = () => `CGP_${Date.now()}_${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    const [paymentRef] = useState(generateRef);

    const config = {
        reference: paymentRef,
        email: userEmail || 'agent@cyberguard.ai',
        amount: getMerchantAmount(selectedPlan),
        publicKey: import.meta.env.VITE_PUBLIC_PAYSTACK_PUBLIC_KEY || 'pk_test_placeholder',
        currency: 'KES',
        metadata: {
            plan: selectedPlan?.id || 'pro'
        }
    };

    const initializePayment = usePaystackPayment(config);

    React.useEffect(() => {
        if (selectedPlan && loading) {
            // ── Save reference BEFORE opening Paystack ──────────────────
            // This ensures recovery is possible if the user refreshes or
            // the network drops after the popup opens but before onSuccess.
            const token = session?.access_token;
            if (token) {
                axios.post(`${BASE_URL}/api/payments/pending`,
                    { reference: paymentRef, plan: selectedPlan.id },
                    { headers: { Authorization: `Bearer ${token}` } }
                ).catch(err => console.warn('[CyberGuard] Could not save pending ref:', err.message));
            }

            initializePayment(onSuccess, onClosePayment);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedPlan, loading]);

    const handleUpgrade = (plan) => {
        if (plan.disabled || plan.id === currentTier) return;
        setSelectedPlan(plan);
        setLoading(true);
    };

    const onSuccess = async (reference) => {
        try {
            const token = session?.access_token || localStorage.getItem('supabase.auth.token');
            const response = await axios.get(
                `${BASE_URL}/api/payments/verify/${reference.reference}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                alert('Clearance Level Elevated: OPERATIVE_STATUS_ACTIVE');
                window.location.reload();
            }
        } catch (err) {
            console.error('Verification failed:', err);
            // Don't alarm the user — the webhook will reconcile server-side
            alert('SIGNAL_INTERCEPTED: Payment received. Your tier upgrade is being processed and will reflect shortly.');
            setTimeout(() => window.location.reload(), 3000);
        } finally {
            setLoading(false);
            onClose();
        }
    };

    const onClosePayment = () => {
        setLoading(false);
        setSelectedPlan(null);
        console.log('[CyberGuard] Payment modal closed by user');
    };

    return (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="bg-[#050505] border border-white/10 rounded-2xl max-w-5xl w-full relative overflow-hidden shadow-2xl shadow-cyber-orange/10"
            >
                {/* Visual Flair */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyber-orange to-transparent" />
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-cyber-orange/10 blur-[100px] rounded-full" />

                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 p-2 text-gray-500 hover:text-white bg-white/5 rounded-lg border border-transparent hover:border-white/10 transition-all z-20"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="p-8 md:p-12">
                    <div className="text-center mb-12">
                        <h2 className="text-sm font-mono text-cyber-orange tracking-[0.3em] uppercase mb-4">Elevate Your Clearance</h2>
                        <h3 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter">Choose Your Security Tier</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {plans.map((plan) => {
                            const isCurrent = plan.id === currentTier;
                            // Logic for showing "All set" or "Clearance Updated"
                            let buttonText = plan.id === currentTier ? 'CURRENT_TIER' : plan.cta;
                            let subtext = null;

                            if (isCurrent && currentTier === 'enterprise') {
                                buttonText = "YOU'RE ALL SET";
                                subtext = expiryDate ? `Clearance valid until ${new Date(expiryDate).toLocaleDateString()}` : "Active Clearance";
                            } else if (isCurrent && currentTier === 'pro') {
                                buttonText = "CLEARANCE UPDATED";
                                subtext = expiryDate ? `Level valid until ${new Date(expiryDate).toLocaleDateString()}` : "Active Level";
                            }

                            return (
                                <div
                                    key={plan.id}
                                    className={`relative rounded-2xl p-6 flex flex-col transition-all duration-300 ${plan.popular
                                        ? 'bg-cyber-orange/[0.03] border-cyber-orange/40 ring-1 ring-cyber-orange/20 shadow-xl shadow-cyber-orange/5'
                                        : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                                        } border`}
                                >
                                    {plan.popular && (
                                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-cyber-orange text-black text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                                            Most Popular
                                        </div>
                                    )}

                                    <div className="flex items-center gap-3 mb-4">
                                        <div className={`p-2 rounded-lg ${plan.popular ? 'bg-cyber-orange/20 border-cyber-orange/40' : 'bg-white/5 border-white/10'} border`}>
                                            {plan.icon}
                                        </div>
                                        <h4 className="font-mono font-bold text-white text-sm tracking-widest">{plan.name}</h4>
                                    </div>

                                    <div className="flex items-baseline gap-1 mb-2">
                                        <span className="text-3xl font-black text-white">${plan.price}</span>
                                        <span className="text-xs text-gray-500 font-mono">/MO</span>
                                    </div>

                                    <p className="text-[11px] text-gray-500 font-mono mb-6 leading-relaxed h-8">
                                        {plan.description}
                                    </p>

                                    <ul className="space-y-3 mb-8 flex-1">
                                        {plan.features.map((feature, i) => (
                                            <li key={i} className="flex gap-3 text-[11px] font-mono text-gray-400 leading-tight">
                                                <Check className={`w-3.5 h-3.5 flex-shrink-0 ${plan.popular ? 'text-cyber-orange' : 'text-gray-600'}`} />
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="space-y-3">
                                        <button
                                            onClick={() => handleUpgrade(plan)}
                                            disabled={loading || isCurrent}
                                            className={`w-full py-3 rounded-xl font-black font-mono text-xs tracking-widest transition-all ${isCurrent
                                                ? 'bg-transparent border border-white/10 text-gray-500 cursor-default opacity-80'
                                                : plan.popular
                                                    ? 'bg-cyber-orange text-black hover:bg-white shadow-lg shadow-cyber-orange/20'
                                                    : 'bg-white/5 hover:bg-white/10 text-white border border-white/10'
                                                } flex flex-col items-center justify-center gap-0.5`}
                                        >
                                            {loading && selectedPlan?.id === plan.id ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <>
                                                    <span>{buttonText}</span>
                                                </>
                                            )}
                                        </button>
                                        {subtext && (
                                            <p className="text-[9px] text-center font-mono text-cyber-orange/60 uppercase tracking-tighter">
                                                {subtext}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-12 pt-8 border-t border-white/5 text-center">
                        <p className="text-[10px] font-mono text-gray-600 uppercase tracking-widest">
                            Secure transactions powered by <span className="text-white">Paystack</span> · Enterprise-grade Encryption
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default UpgradeModal;
