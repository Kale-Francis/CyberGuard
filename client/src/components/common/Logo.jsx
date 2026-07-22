import React from 'react';
import { Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

const Logo = ({ className = "" }) => {
    return (
        <Link to="/" className={`flex items-center gap-2 font-mono group ${className}`}>
            <div className="relative">
                <Shield className="w-8 h-8 text-cyber-orange group-hover:text-white transition-colors" />
                <div className="absolute inset-0 bg-cyber-orange/20 blur-md rounded-full group-hover:bg-white/20 transition-colors"></div>
            </div>
            <span className="text-xl font-bold tracking-tighter">
                CYBER<span className="text-cyber-orange">GUARD</span>
            </span>
        </Link>
    );
};

export default Logo;
