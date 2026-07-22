import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { supabase } from './lib/supabase';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Auth from './pages/Auth';
import Pricing from './pages/Pricing';

import CyberField from './components/3d/CyberField';
import About from './pages/About';
import Contact from './pages/Contact';
import Features from './pages/Features';
import Blog from './pages/resources/Blog';
import Docs from './pages/resources/Docs';
import Api from './pages/resources/Api';
import { Privacy, Terms, Security, Data } from './pages/legal/Legal';

// Public pages share Navbar + Footer
const PublicLayout = ({ children }) => (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-cyber-orange selection:text-white flex flex-col relative overflow-x-hidden">
        <CyberField />
        <div className="relative z-10 flex flex-col flex-grow">
            <Navbar />
            <main className="flex-grow pt-20">{children}</main>
            <Footer />
        </div>
    </div>
);

// Auth pages (Login/Signup) — preserve background but NO Navbar/Footer
const AuthLayout = ({ children }) => (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-cyber-orange selection:text-white flex flex-col relative overflow-x-hidden">
        <CyberField />
        <div className="relative z-10 flex flex-col flex-grow">
            <main className="flex-grow flex items-center justify-center">{children}</main>
        </div>
    </div>
);

function App() {
    const [isAuthenticating, setIsAuthenticating] = useState(
        window.location.hash.includes('access_token') || window.location.hash.includes('type=recovery')
    );

    // Global Auth Listener to handle verification links and OAuth redirects
    useEffect(() => {
        const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN' && session) {
                // If it's an OAuth sign-in, store the provider token for GitHub API usage
                if (session.provider_token) {
                    localStorage.setItem('github_provider_token', session.provider_token);
                }

                const path = window.location.pathname;
                if (path === '/' || path === '/login' || path === '/signup') {
                    window.location.replace('/dashboard');
                }
            }
        });

        // Fail-safe to remove loading screen if auth processing gets stuck
        if (isAuthenticating) {
            setTimeout(() => setIsAuthenticating(false), 3000);
        }

        return () => {
            if (authListener?.subscription) {
                authListener.subscription.unsubscribe();
            }
        };
    }, [isAuthenticating]);

    if (isAuthenticating) {
        return (
            <div className="min-h-screen bg-black flex flex-col items-center justify-center relative font-mono text-white">
                <div className="absolute inset-0 cyber-grid opacity-20" />
                <Shield className="w-16 h-16 text-cyber-orange mb-6 animate-pulse z-10" />
                <h2 className="text-xl tracking-widest uppercase z-10 text-cyber-orange">Establishing Secure Connection</h2>
                <p className="text-gray-500 text-sm mt-3 z-10 blink">Decrypting clearance tokens...</p>
                <div className="w-48 h-1 bg-white/10 mt-6 rounded-full overflow-hidden z-10">
                    <div className="h-full bg-cyber-orange w-1/2 animate-[pulse_1s_ease-in-out_infinite]" />
                </div>
            </div>
        );
    }

    return (
        <BrowserRouter>
            <Routes>
                {/* Dashboard — full-screen, NO shared navbar/footer */}
                <Route path="/dashboard" element={<Dashboard />} />

                <Route path="/login" element={<AuthLayout><Auth /></AuthLayout>} />
                <Route path="/signup" element={<AuthLayout><Auth /></AuthLayout>} />

                {/* All other public routes with shared layout */}
                <Route path="/*" element={
                    <PublicLayout>
                        <Routes>
                            <Route path="/" element={<Landing />} />
                            <Route path="/features" element={<Features />} />
                            <Route path="/pricing" element={<Pricing />} />

                            {/* Info */}
                            <Route path="/about" element={<About />} />
                            <Route path="/contact" element={<Contact />} />

                            {/* Resources */}
                            <Route path="/blog" element={<Blog />} />
                            <Route path="/blog/:category" element={<Blog />} />
                            <Route path="/docs" element={<Docs />} />
                            <Route path="/docs/:section" element={<Docs />} />
                            <Route path="/api-docs" element={<Api />} />
                            <Route path="/api-docs/:section" element={<Api />} />

                            {/* Legal */}
                            <Route path="/privacy" element={<Privacy />} />
                            <Route path="/terms" element={<Terms />} />
                            <Route path="/security" element={<Security />} />
                            <Route path="/data" element={<Data />} />
                        </Routes>
                    </PublicLayout>
                } />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
