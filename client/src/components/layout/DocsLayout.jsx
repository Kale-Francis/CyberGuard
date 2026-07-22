import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const DocsLayout = ({ children, title, links }) => {
    const location = useLocation();

    return (
        <div className="min-h-screen bg-transparent text-gray-300 font-sans pt-20">
            <div className="container mx-auto px-6 lg:px-12 flex flex-col lg:flex-row gap-12">
                {/* Fixed/Sticky Sidebar */}
                <aside className="w-full lg:w-64 lg:shrink-0 lg:sticky lg:top-24 lg:h-[calc(100vh-120px)] overflow-y-auto py-8 border-b lg:border-b-0 lg:border-r border-white/5 pr-6 custom-scrollbar">
                    <div className="mb-8">
                        <h3 className="text-xs font-mono font-bold tracking-[0.2em] text-cyber-orange mb-6 uppercase">
                            Navigation
                        </h3>
                        <nav className="space-y-4">
                            {links.map((group) => (
                                <div key={group.title} className="space-y-2">
                                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">{group.title}</h4>
                                    <ul className="space-y-1">
                                        {group.items.map((item) => (
                                            <li key={item.path}>
                                                <Link
                                                    to={item.path}
                                                    className={`block py-1.5 text-sm transition-colors hover:text-white ${location.pathname === item.path
                                                        ? 'text-cyber-orange font-medium border-l-2 border-cyber-orange pl-3 -ml-[1px]'
                                                        : 'pl-3 border-l-2 border-transparent text-gray-500'
                                                        }`}
                                                >
                                                    {item.label}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </nav>
                    </div>
                </aside>

                {/* Main Content Area */}
                <main className="flex-1 py-8 lg:py-12 max-w-4xl">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <header className="mb-12">
                            {title && (
                                <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4 tracking-tight">
                                    {title}
                                </h1>
                            )}
                            <div className="h-1 w-20 bg-cyber-orange"></div>
                        </header>

                        <div className="prose prose-invert prose-orange max-w-none">
                            {children}
                        </div>
                    </motion.div>
                </main>

                {/* Right Sidebar - Page TOC (Optional/Responsive) */}
                <aside className="hidden xl:block w-56 shrink-0 py-8 sticky top-24 h-fit">
                    <div className="p-4 rounded-lg bg-white/5 border border-white/5">
                        <h5 className="text-xs font-bold text-white mb-4 uppercase">On this page</h5>
                        <ul className="text-xs space-y-3 text-gray-500">
                            <li className="hover:text-cyber-orange cursor-pointer">Overview</li>
                            <li className="hover:text-cyber-orange cursor-pointer">Implementation</li>
                            <li className="hover:text-cyber-orange cursor-pointer">Best Practices</li>
                        </ul>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default DocsLayout;
