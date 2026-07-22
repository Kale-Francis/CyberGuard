import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../common/Logo';

const Footer = () => {
    return (
        <footer className="bg-black/20 backdrop-blur-lg border-t border-white/5 pt-20 pb-10 relative z-10">
            <div className="container mx-auto px-6">
                <div className="grid md:grid-cols-4 gap-12 mb-16">
                    <div className="col-span-1 md:col-span-2">
                        <Logo />
                        <p className="mt-6 text-gray-400 max-w-sm">
                            Automated offensive security for the modern web.
                            Detect, fix, and prevent vulnerabilities in your codebase before deployment.
                        </p>
                    </div>

                    <div>
                        <h4 className="font-bold text-white mb-6">Product</h4>
                        <ul className="space-y-4">
                            <li><Link to="/features" className="text-gray-500 hover:text-cyber-orange transition-colors">Features</Link></li>
                            <li><Link to="/pricing" className="text-gray-500 hover:text-cyber-orange transition-colors">Pricing</Link></li>
                            <li><Link to="/api" className="text-gray-500 hover:text-cyber-orange transition-colors">API</Link></li>
                            <li><Link to="/docs" className="text-gray-500 hover:text-cyber-orange transition-colors">Documentation</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-bold text-white mb-6">Company</h4>
                        <ul className="space-y-4">
                            <li><Link to="/about" className="text-gray-500 hover:text-cyber-orange transition-colors">About Us</Link></li>
                            <li><Link to="/blog" className="text-gray-500 hover:text-cyber-orange transition-colors">Blog</Link></li>
                            <li><Link to="/contact" className="text-gray-500 hover:text-cyber-orange transition-colors">Contact</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="text-gray-600 text-sm">
                        © 2024 CyberGuard. A flagship product of <a href="https://nexonic-industries.vercel.app/" target="_blank" rel="noopener noreferrer" className="text-cyber-orange hover:text-white transition-colors">Nexonic Industries</a>.
                    </div>
                    <div className="flex gap-6 text-sm">
                        <Link to="/privacy" className="text-gray-600 hover:text-white transition-colors">Privacy</Link>
                        <Link to="/terms" className="text-gray-600 hover:text-white transition-colors">Terms</Link>
                        <Link to="/security" className="text-gray-600 hover:text-white transition-colors">Security</Link>
                        <Link to="/data" className="text-gray-600 hover:text-white transition-colors">Data</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

const SocialIcon = ({ icon }) => (
    <div className="w-10 h-10 border border-cyber-gray flex items-center justify-center text-gray-400 hover:text-cyber-orange hover:border-cyber-orange transition-all cursor-pointer rounded-sm">
        {icon}
    </div>
);

export default Footer;
