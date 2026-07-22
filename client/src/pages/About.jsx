import React from 'react';
import GlassCard from '../components/ui/GlassCard';
import { ExternalLink, Shield } from 'lucide-react';

const About = () => {
    return (
        <div className="container mx-auto px-6 py-24 relative z-10">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-5xl font-bold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500">About CyberGuard</h1>

                <GlassCard className="mb-12">
                    <p className="text-xl text-gray-300 leading-relaxed mb-6">
                        CyberGuard was born from a simple observation: modern development is too fast for traditional security.
                        As "vibe-coding" with AI becomes the norm, subtle vulnerabilities are slipping into production at an alarming rate.
                    </p>
                    <p className="text-xl text-gray-300 leading-relaxed mb-6">
                        Our mission is to arm developers with the same offensive security capabilities used by nation-state actors,
                        automated and integrated directly into the CI/CD pipeline.
                    </p>
                </GlassCard>

                <h2 className="text-3xl font-bold mb-6">Part of Nexonic Industries</h2>
                <GlassCard className="border-cyber-orange/20 flex flex-col md:flex-row items-center gap-8">
                    <div className="flex-shrink-0 bg-white/5 p-6 rounded-full">
                        <Shield className="w-16 h-16 text-cyber-orange" />
                    </div>
                    <div>
                        <p className="text-gray-400 mb-4">
                            CyberGuard is a flagship security product by <strong className="text-white">Nexonic Industries</strong>,
                            a forward-thinking technology conglomerate dedicated to building the digital infrastructure of the future.
                        </p>
                        <a
                            href="https://nexonic-industries.vercel.app/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-cyber-orange hover:text-white transition-colors font-bold tracking-widest"
                        >
                            VISIT PARENT COMPANY <ExternalLink className="w-4 h-4" />
                        </a>
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

export default About;
