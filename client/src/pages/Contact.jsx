import React, { useState } from 'react';
import GlassCard from '../components/ui/GlassCard';
import { Mail, MessageSquare, Send } from 'lucide-react';

const Contact = () => {
    const [sent, setSent] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setSent(true);
        // In a real app, this would send an email via backend
    };

    return (
        <div className="container mx-auto px-6 py-24 relative z-10">
            <div className="max-w-3xl mx-auto">
                <h1 className="text-5xl font-bold mb-8">Establish Comms</h1>

                <div className="grid md:grid-cols-2 gap-8 mb-12">
                    <GlassCard className="flex items-center gap-4">
                        <div className="p-3 bg-cyber-orange/10 rounded-full text-cyber-orange">
                            <Mail className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-400 text-sm">DIRECT CHANNEL</h3>
                            <a href="mailto:cyguardassist@gmail.com" className="text-white hover:text-cyber-orange transition-colors">cyguardassist@gmail.com</a>
                        </div>
                    </GlassCard>

                    <GlassCard className="flex items-center gap-4">
                        <div className="p-3 bg-blue-500/10 rounded-full text-blue-500">
                            <MessageSquare className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-400 text-sm">SUPPORT LINE</h3>
                            <p className="text-white">24/7 for Enterprise</p>
                        </div>
                    </GlassCard>
                </div>

                <GlassCard>
                    <h2 className="text-2xl font-bold mb-6">Send Encrypted Message</h2>
                    {sent ? (
                        <div className="text-center py-12">
                            <div className="inline-block p-4 rounded-full bg-green-500/20 text-green-500 mb-4">
                                <Send className="w-8 h-8" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Message Transmitted</h3>
                            <p className="text-gray-400">Our agents will respond shortly.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-mono text-gray-500 mb-2">IDENTITY</label>
                                    <input type="text" placeholder="Name" className="w-full bg-black/50 border border-cyber-gray p-3 text-white rounded focus:border-cyber-orange focus:outline-none transition-colors" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-mono text-gray-500 mb-2">CONTACT_POINT</label>
                                    <input type="email" placeholder="Email" className="w-full bg-black/50 border border-cyber-gray p-3 text-white rounded focus:border-cyber-orange focus:outline-none transition-colors" required />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-mono text-gray-500 mb-2">TRANSMISSION_CONTENT</label>
                                <textarea rows="5" placeholder="How can we help?" className="w-full bg-black/50 border border-cyber-gray p-3 text-white rounded focus:border-cyber-orange focus:outline-none transition-colors" required></textarea>
                            </div>
                            <button className="w-full py-4 bg-white text-black font-bold hover:bg-cyber-orange transition-colors">
                                SEND MESSAGE
                            </button>
                        </form>
                    )}
                </GlassCard>
            </div>
        </div>
    );
};

export default Contact;
