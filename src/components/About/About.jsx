import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaLaughSquint, FaBookOpen, FaFeatherAlt, FaHeart, FaPalette, FaArrowRight } from 'react-icons/fa';

const About = () => {
    const features = [
        { icon: <FaLaughSquint />, title: 'Jokes', desc: 'Share and discover hilarious comedy', color: 'from-amber-400 to-orange-500' },
        { icon: <FaBookOpen />, title: 'Stories', desc: 'Read and write captivating tales', color: 'from-emerald-400 to-green-500' },
        { icon: <FaFeatherAlt />, title: 'Poems', desc: 'Express emotions through verse', color: 'from-violet-400 to-purple-500' },
        { icon: <FaHeart />, title: 'Pickup Lines', desc: 'Charm with clever one-liners', color: 'from-rose-400 to-pink-500' },
        { icon: <FaPalette />, title: 'Drawings', desc: 'Showcase your visual art', color: 'from-cyan-400 to-blue-500' },
    ];

    return (
        <div className="min-h-screen relative">
            <div className="aurora-bg" />

            <div className="relative z-10 max-w-4xl mx-auto px-4 py-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-16"
                >
                    <h1 className="text-4xl sm:text-5xl font-bold font-['Poppins'] text-white mb-4">
                        About <span className="gradient-text">Creationity</span>
                    </h1>
                    <p className="text-white/50 text-lg max-w-2xl mx-auto leading-relaxed">
                        A platform where creativity meets community. Share your jokes, stories, poems,
                        pickup lines, and drawings with the world.
                    </p>
                </motion.div>

                {/* Features */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-16">
                    {features.map((f, i) => (
                        <motion.div
                            key={f.title}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="glass-card-static p-6 text-center"
                        >
                            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} mx-auto flex items-center justify-center text-white text-xl mb-4`}>
                                {f.icon}
                            </div>
                            <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                            <p className="text-white/40 text-sm">{f.desc}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Mission */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="glass-card-static p-10 text-center mb-12"
                >
                    <h2 className="text-2xl font-bold text-white mb-4 font-['Poppins']">Our Mission</h2>
                    <p className="text-white/50 leading-relaxed max-w-2xl mx-auto">
                        We believe everyone has a creative spark. Creationity is the platform to nurture that spark —
                        connecting creators, inspiring audiences, and celebrating the art of expression in all its forms.
                    </p>
                </motion.div>

                {/* CTA */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    className="text-center"
                >
                    <Link to="/Signin" className="btn-primary text-base px-8 py-3.5 group">
                        Join the Community
                        <FaArrowRight className="ml-2 text-sm group-hover:translate-x-1 transition-transform" />
                    </Link>
                </motion.div>
            </div>
        </div>
    );
};

export default About;