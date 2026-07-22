import React from 'react';
import { useParams, Link } from 'react-router-dom';
import DocsLayout from '../../components/layout/DocsLayout';

const Blog = () => {
    const { category } = useParams();

    const navLinks = [
        {
            title: 'Categories',
            items: [
                { label: 'All Transmissions', path: '/blog' },
                { label: 'Security Alerts', path: '/blog/alerts' },
                { label: 'Engineering Logs', path: '/blog/engineering' },
                { label: 'Platform Updates', path: '/blog/updates' },
            ]
        }
    ];

    const allPosts = [
        {
            id: 1,
            title: "The Death of Static Analysis",
            date: "Jan 12, 2026",
            snippet: "Why Regex-based scanners are failing in the age of AI-generated code, and why semantic AST analysis is the only way forward. We explore the transition from pattern matching to logic reasoning.",
            tag: "Engineering",
            category: "engineering"
        },
        {
            id: 2,
            title: "Zero-Day in popular Auth Lib",
            date: "Jan 08, 2026",
            snippet: "How CyberGuard detected a logic flaw in a widely used authentication middleware before it was published to NVD. A look at contextual threat modeling in action.",
            tag: "Security Alert",
            category: "alerts"
        },
        {
            id: 3,
            title: "How we scaled to 1M scans/day",
            date: "Dec 24, 2025",
            snippet: "A deep dive into our serverless architecture, using Rust for the scanner core and Node.js for the orchestration layer. Lessons learned from managing massive data ingestion pipelines.",
            tag: "Engineering",
            category: "engineering"
        },
        {
            id: 4,
            title: "Version 2.4.0 Release Notes",
            date: "Dec 15, 2025",
            snippet: "Introducing support for Rust and Go, automated PR comments, and 50% faster analysis speeds. Our most significant platform update to date.",
            tag: "Updates",
            category: "updates"
        },
        {
            id: 5,
            title: "Bypassing WAFs with Logic flaws",
            date: "Nov 30, 2025",
            snippet: "A technical exploration of why Web Application Firewalls often miss sophisticated logic-based exploits and how CyberGuard detects these at the source code level.",
            tag: "Security Alert",
            category: "alerts"
        }
    ];

    const filteredPosts = category
        ? allPosts.filter(post => post.category === category)
        : allPosts;

    const categoryTitles = {
        undefined: "All Transmissions",
        'alerts': "Security Alerts",
        'engineering': "Engineering Logs",
        'updates': "Platform Updates"
    };

    return (
        <DocsLayout title={categoryTitles[category] || "Blog"} links={navLinks}>
            <div className="space-y-12">
                {filteredPosts.length > 0 ? (
                    filteredPosts.map((post) => (
                        <article key={post.id} className="group cursor-pointer">
                            <div className="flex items-center gap-4 mb-4">
                                <span className="text-xs font-mono text-cyber-orange border border-cyber-orange/30 px-2 py-1 rounded">
                                    {post.tag}
                                </span>
                                <span className="text-xs text-gray-500 font-mono italic">
                                    {post.date}
                                </span>
                            </div>
                            <h2 className="text-3xl font-bold text-white mb-4 group-hover:text-cyber-orange transition-colors tracking-tight">
                                {post.title}
                            </h2>
                            <p className="text-gray-400 text-lg leading-relaxed mb-6">
                                {post.snippet}
                            </p>
                            <div className="flex items-center gap-2 text-cyber-orange font-bold text-sm tracking-widest uppercase">
                                Open Transmission <span>&rarr;</span>
                            </div>
                            <div className="h-px bg-white/5 w-full mt-12"></div>
                        </article>
                    ))
                ) : (
                    <div className="text-center py-20 border border-dashed border-white/10 rounded-xl">
                        <p className="text-gray-500 italic">No transmissions found in this frequency.</p>
                        <Link to="/blog" className="text-cyber-orange mt-4 inline-block hover:underline italic">Return to Main Frequency</Link>
                    </div>
                )}
            </div>
        </DocsLayout>
    );
};

export default Blog;
