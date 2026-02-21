import React from 'react';
import { Link } from 'react-router-dom';
import { FaGithub, FaTwitter, FaHeart } from 'react-icons/fa';

const Footer = () => {
    return (
        <footer className="relative mt-20">
            {/* Gradient Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="flex flex-col md:flex-row items-center justify-between space-y-6 md:space-y-0">
                    {/* Logo & Copy */}
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center shadow-lg">
                            <span className="text-white font-bold text-sm">C</span>
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-white/80 font-['Poppins']">Creationity</p>
                            <p className="text-xs text-white/30">Share Your Creativity</p>
                        </div>
                    </div>

                    {/* Links */}
                    <div className="flex items-center space-x-6">
                        <Link to="/about" className="text-sm text-white/40 hover:text-white/80 transition-colors">About</Link>
                        <Link to="/contact" className="text-sm text-white/40 hover:text-white/80 transition-colors">Contact</Link>
                        <a href="https://github.com" target="_blank" rel="noreferrer" className="text-white/40 hover:text-white/80 transition-colors">
                            <FaGithub size={18} />
                        </a>
                    </div>

                    {/* Made With */}
                    <p className="text-xs text-white/30 flex items-center">
                        Made with <FaHeart className="mx-1 text-pink-500 text-[10px]" /> © {new Date().getFullYear()}
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;