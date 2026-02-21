import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import {
    FaLaughSquint, FaBookOpen, FaFeatherAlt, FaHeart,
    FaPalette, FaArrowRight, FaStar, FaUsers, FaEye, FaComments
} from 'react-icons/fa';

const Home = () => {
    const { isAuthenticated, token } = useAuth();
    const [counts, setCounts] = useState({ users: 0, posts: 0, likes: 0, views: 0 });
    const [unreadMessages, setUnreadMessages] = useState(0);

    const API_BASE = import.meta.env.VITE_API_URL || 'https://creationity-backend.onrender.com/api';

    useEffect(() => {
        // Animated counters
        const targets = { users: 500, posts: 2400, likes: 12000, views: 48000 };
        const duration = 2000;
        const steps = 60;
        const interval = duration / steps;

        let step = 0;
        const timer = setInterval(() => {
            step++;
            const progress = Math.min(step / steps, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCounts({
                users: Math.floor(targets.users * eased),
                posts: Math.floor(targets.posts * eased),
                likes: Math.floor(targets.likes * eased),
                views: Math.floor(targets.views * eased),
            });
            if (step >= steps) clearInterval(timer);
        }, interval);

        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (isAuthenticated && token) {
            fetchUnreadCount();
            const interval = setInterval(fetchUnreadCount, 30000); // Check every 30s
            return () => clearInterval(interval);
        }
    }, [isAuthenticated, token]);

    const fetchUnreadCount = async () => {
        try {
            const res = await fetch(`${API_BASE}/messages/unread-count`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setUnreadMessages(data.count);
            }
        } catch (err) {
            console.error('Failed to fetch unread count:', err);
        }
    };

    const contentTypes = [
        { type: 'joke', label: 'Jokes', icon: <FaLaughSquint />, color: 'from-amber-400 to-orange-500', desc: 'Share hilarious jokes', path: '/jokes' },
        { type: 'story', label: 'Stories', icon: <FaBookOpen />, color: 'from-emerald-400 to-green-500', desc: 'Tell captivating tales', path: '/story' },
        { type: 'poem', label: 'Poems', icon: <FaFeatherAlt />, color: 'from-violet-400 to-purple-500', desc: 'Express through verse', path: '/poem' },
        { type: 'pickup-line', label: 'Pickup Lines', icon: <FaHeart />, color: 'from-rose-400 to-pink-500', desc: 'Charm with words', path: '/pickupline' },
        { type: 'drawing', label: 'Drawings', icon: <FaPalette />, color: 'from-cyan-400 to-blue-500', desc: 'Showcase your art', path: '/drawing' },
    ];

    const formatNum = (n) => n >= 1000 ? `${(n / 1000).toFixed(1)}K` : n;

    const stats = [
        { label: 'Creators', value: formatNum(counts.users), icon: <FaUsers />, color: 'text-purple-400' },
        { label: 'Creations', value: formatNum(counts.posts), icon: <FaStar />, color: 'text-pink-400' },
        { label: 'Likes', value: formatNum(counts.likes), icon: <FaHeart />, color: 'text-red-400' },
        { label: 'Views', value: formatNum(counts.views), icon: <FaEye />, color: 'text-cyan-400' },
    ];

    return (
        <div className="min-h-screen relative">
            {/* Aurora Background */}
            <div className="aurora-bg" />

            {/* Hero Section */}
            <section className="relative pt-12 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <div className="text-center">
                    {/* Floating orbs background */}
                    <div className="absolute top-20 left-10 w-72 h-72 bg-purple-600/10 rounded-full blur-3xl animate-float" />
                    <div className="absolute top-40 right-10 w-96 h-96 bg-pink-600/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
                    <div className="absolute bottom-20 left-1/3 w-64 h-64 bg-cyan-600/8 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }} />

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold bg-purple-500/10 border border-purple-500/20 text-purple-300 mb-6">
                            <span className="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse" />
                            Platform is Live
                        </span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                        className="text-5xl sm:text-6xl lg:text-7xl font-extrabold font-['Poppins'] leading-tight mb-6 relative z-10"
                    >
                        <span className="text-white">Where Ideas</span>
                        <br />
                        <span className="gradient-text text-shadow-glow">Come Alive</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="text-lg sm:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed"
                    >
                        A creative platform for sharing jokes, stories, poems, pickup lines, and drawings
                        with a community that celebrates creativity.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-4"
                    >
                        {isAuthenticated ? (
                            <>
                                <Link to="/all" className="btn-primary text-base px-8 py-3.5 group">
                                    Explore Content
                                    <FaArrowRight className="ml-2 text-sm group-hover:translate-x-1 transition-transform" />
                                </Link>
                                <Link to="/create" className="btn-secondary text-base px-8 py-3.5">
                                    Start Creating
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link to="/Signin" className="btn-primary text-base px-8 py-3.5 group">
                                    Get Started Free
                                    <FaArrowRight className="ml-2 text-sm group-hover:translate-x-1 transition-transform" />
                                </Link>
                                <Link to="/all" className="btn-secondary text-base px-8 py-3.5">
                                    Browse Content
                                </Link>
                            </>
                        )}
                    </motion.div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-12 px-4 max-w-5xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="grid grid-cols-2 md:grid-cols-4 gap-4"
                >
                    {stats.map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            className="glass-card-static p-6 text-center"
                        >
                            <div className={`text-2xl ${stat.color} mb-2`}>{stat.icon}</div>
                            <p className="text-2xl font-bold text-white font-['Poppins']">{stat.value}</p>
                            <p className="text-sm text-white/40 mt-1">{stat.label}</p>
                        </motion.div>
                    ))}
                </motion.div>
            </section>

            {/* Content Types Section */}
            <section className="py-16 px-4 max-w-6xl mx-auto">
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    className="text-center mb-12"
                >
                    <h2 className="text-3xl sm:text-4xl font-bold font-['Poppins'] text-white mb-4">
                        Explore <span className="gradient-text">Categories</span>
                    </h2>
                    <p className="text-white/40 max-w-xl mx-auto">
                        Discover and share content across five unique creative categories
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {contentTypes.map((ct, i) => (
                        <motion.div
                            key={ct.type}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.08 }}
                        >
                            <Link to={ct.path} className="block group">
                                <div className="glass-card p-6 relative overflow-hidden">
                                    {/* Gradient accent */}
                                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${ct.color} opacity-60 group-hover:opacity-100 transition-opacity`} />

                                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${ct.color} flex items-center justify-center text-white text-xl mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                                        {ct.icon}
                                    </div>
                                    <h3 className="text-lg font-bold text-white mb-1 font-['Poppins']">{ct.label}</h3>
                                    <p className="text-sm text-white/40 mb-4">{ct.desc}</p>
                                    <div className="flex items-center text-sm font-medium text-white/50 group-hover:text-white/80 transition-colors">
                                        <span>Explore</span>
                                        <FaArrowRight className="ml-2 text-xs group-hover:translate-x-1.5 transition-transform" />
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    ))}

                    {/* CTA Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4 }}
                    >
                        <Link to={isAuthenticated ? '/create' : '/Signin'} className="block group h-full">
                            <div className="glass-card p-6 h-full flex flex-col items-center justify-center text-center border-dashed border-2 border-white/10 hover:border-purple-500/30 bg-transparent">
                                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center text-white text-2xl mb-4 animate-pulse-glow">
                                    +
                                </div>
                                <h3 className="text-lg font-bold text-white mb-1 font-['Poppins']">Create Yours</h3>
                                <p className="text-sm text-white/40">Join the community</p>
                            </div>
                        </Link>
                    </motion.div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4 max-w-4xl mx-auto text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="glass-card-static p-12 relative overflow-hidden"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 to-pink-500/5" />
                    <div className="relative z-10">
                        <h2 className="text-3xl sm:text-4xl font-bold font-['Poppins'] text-white mb-4">
                            Ready to <span className="gradient-text">Create</span>?
                        </h2>
                        <p className="text-white/50 mb-8 max-w-lg mx-auto">
                            Join thousands of creators sharing their best content every day.
                        </p>
                        <Link
                            to={isAuthenticated ? '/create' : '/Signin'}
                            className="btn-primary text-base px-10 py-4 group"
                        >
                            {isAuthenticated ? 'Start Creating' : 'Sign Up Free'}
                            <FaArrowRight className="ml-2 text-sm group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                </motion.div>
            </section>

            {/* Floating Message Button */}
            {isAuthenticated && (
                <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 1 }}
                    className="fixed bottom-8 right-8 z-40"
                >
                    <Link
                        to="/messages"
                        className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 hover:-translate-y-1 transition-all group relative"
                    >
                        <FaComments size={24} className="group-hover:scale-110 transition-transform" />
                        {unreadMessages > 0 && (
                            <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-red-500 border-2 border-[#0a0a0a] text-[10px] font-bold flex items-center justify-center">
                                {unreadMessages > 9 ? '9+' : unreadMessages}
                            </span>
                        )}
                        <div className="absolute -top-12 right-0 bg-white/10 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-xl text-xs font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                            Messages
                        </div>
                    </Link>
                </motion.div>
            )}
        </div>
    );
};

export default Home;