import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from '../common/Logo';
import { Menu, X } from 'lucide-react';

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const location = useLocation();

    // Effect to handle scroll transparency
    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { name: 'Features', path: '/#features' },
        { name: 'Pricing', path: '/pricing' },
        { name: 'Docs', path: '/docs' },
    ];

    const isDashboard = location.pathname.includes('/dashboard');

    if (isDashboard) return null; // Don't show public nav on dashboard

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 border-b ${scrolled ? 'bg-black/40 backdrop-blur-xl border-white/5' : 'bg-transparent border-transparent'}`}>
            <div className="container mx-auto px-6 h-24 flex items-center justify-between">
                <Logo />

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-10">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className="text-sm font-medium text-gray-300 hover:text-white transition-colors tracking-wide"
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>

                {/* Auth Buttons */}
                <div className="hidden md:flex items-center gap-6">
                    <Link to="/login" className="text-sm font-bold text-white hover:text-cyber-orange transition-colors tracking-wide">
                        LOG IN
                    </Link>
                    <Link to="/signup" className="px-8 py-3 bg-white text-black font-bold text-sm tracking-widest hover:bg-cyber-orange transition-colors clip-path-slant">
                        GET ACCESS
                    </Link>
                </div>

                {/* Mobile Menu Toggle */}
                <button className="md:hidden text-white" onClick={() => setMobileOpen(!mobileOpen)}>
                    {mobileOpen ? <X /> : <Menu />}
                </button>
            </div>

            {/* Mobile Menu */}
            {mobileOpen && (
                <div className="md:hidden absolute top-20 left-0 right-0 bg-black border-b border-cyber-gray p-6 flex flex-col gap-6">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            onClick={() => setMobileOpen(false)}
                            className="text-gray-400 hover:text-cyber-orange font-mono text-lg"
                        >
                            {link.name.toUpperCase()}
                        </Link>
                    ))}
                    <div className="h-px bg-cyber-gray"></div>
                    <Link to="/login" onClick={() => setMobileOpen(false)} className="text-white hover:text-cyber-orange font-bold">
                        LOG IN
                    </Link>
                    <Link to="/signup" onClick={() => setMobileOpen(false)} className="px-6 py-3 bg-cyber-orange text-black font-bold text-center">
                        GET STARTED
                    </Link>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
