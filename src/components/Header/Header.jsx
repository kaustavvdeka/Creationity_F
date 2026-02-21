import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaBars, FaTimes, FaUser, FaSignOutAlt, FaPlus,
  FaPalette, FaHome, FaInfoCircle, FaBook, FaComments
} from 'react-icons/fa';

const Header = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setShowProfileMenu(false);
  }, [location]);

  const navLinks = [
    { path: '/', label: 'Home', icon: <FaHome /> },
    { path: '/all', label: 'Explore', icon: <FaBook /> },
    { path: '/about', label: 'About', icon: <FaInfoCircle /> },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled
          ? 'bg-black/70 backdrop-blur-xl border-b border-white/5 shadow-2xl'
          : 'bg-transparent'
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center shadow-lg group-hover:shadow-purple-500/30 transition-shadow duration-300">
                  <span className="text-white font-bold text-lg font-['Poppins']">C</span>
                </div>
                <div className="absolute inset-0 w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 blur-lg opacity-40 group-hover:opacity-60 transition-opacity" />
              </div>
              <span className="text-xl font-bold font-['Poppins'] gradient-text hidden sm:block">
                Creationity
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center space-x-2 ${isActive(link.path)
                    ? 'text-white'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                    }`}
                >
                  <span className="text-xs">{link.icon}</span>
                  <span>{link.label}</span>
                  {isActive(link.path) && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute bottom-0 left-2 right-2 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                      transition={{ type: 'spring', stiffness: 200, damping: 30 }}
                    />
                  )}
                </Link>
              ))}
            </nav>

            {/* Right Side */}
            <div className="flex items-center space-x-3">
              {isAuthenticated ? (
                <>
                  {/* Create Button */}
                  <Link
                    to="/create"
                    className="hidden sm:flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-300 hover:-translate-y-0.5"
                  >
                    <FaPlus className="text-xs" />
                    <span>Create</span>
                  </Link>

                  {/* Profile Menu */}
                  <div className="relative">
                    <button
                      onClick={() => setShowProfileMenu(!showProfileMenu)}
                      className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-white/5 transition-all duration-300"
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold ring-2 ring-white/10">
                        {user?.avatar ? (
                          <img src={user.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                        ) : (
                          user?.username?.charAt(0).toUpperCase() || 'U'
                        )}
                      </div>
                    </button>

                    <AnimatePresence>
                      {showProfileMenu && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: -5 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -5 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 mt-2 w-56 glass-card-static p-2 z-50"
                        >
                          <div className="px-3 py-2 border-b border-white/10 mb-1">
                            <p className="text-sm font-semibold text-white">{user?.username}</p>
                            <p className="text-xs text-white/40">{user?.email}</p>
                          </div>
                          <Link to="/user" className="flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all">
                            <FaUser className="text-purple-400" />
                            <span>Profile</span>
                          </Link>
                          <Link to="/my-content" className="flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all">
                            <FaBook className="text-pink-400" />
                            <span>My Content</span>
                          </Link>
                          <Link to="/drawing" className="flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all">
                            <FaPalette className="text-cyan-400" />
                            <span>Upload Drawing</span>
                          </Link>
                          <hr className="border-white/10 my-1" />
                          <button
                            onClick={() => { logout(); navigate('/'); }}
                            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all"
                          >
                            <FaSignOutAlt />
                            <span>Sign Out</span>
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <div className="flex items-center space-x-2">
                  <Link
                    to="/Login"
                    className="px-4 py-2 text-sm font-medium text-white/70 hover:text-white rounded-xl hover:bg-white/5 transition-all duration-300"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/Signin"
                    className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-500 rounded-xl hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-300 hover:-translate-y-0.5"
                  >
                    Get Started
                  </Link>
                </div>
              )}

              {/* Messages Link (Authenticated Only) */}
              {isAuthenticated && (
                <Link
                  to="/messages"
                  className={`p-2 rounded-xl transition-all duration-300 relative ${isActive('/messages')
                      ? 'text-white bg-white/10'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                    }`}
                  title="Messages"
                >
                  <FaComments size={20} />
                  <div className="absolute top-1.5 right-1.5 w-2 h-2 bg-cyan-400 rounded-full animate-pulse border border-black shadow-[0_0_8px_rgba(34,211,238,0.6)]" />
                </Link>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all"
              >
                {isMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setIsMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed top-0 right-0 bottom-0 w-72 bg-black/95 backdrop-blur-xl border-l border-white/10 z-50 p-6 md:hidden"
            >
              <div className="flex items-center justify-between mb-8">
                <span className="text-lg font-bold gradient-text font-['Poppins']">Menu</span>
                <button onClick={() => setIsMenuOpen(false)} className="p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/5">
                  <FaTimes size={18} />
                </button>
              </div>

              <nav className="space-y-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive(link.path)
                      ? 'text-white bg-gradient-to-r from-purple-600/20 to-pink-500/20 border border-purple-500/20'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                      }`}
                  >
                    <span>{link.icon}</span>
                    <span>{link.label}</span>
                  </Link>
                ))}
                {isAuthenticated && (
                  <Link
                    to="/messages"
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive('/messages')
                        ? 'text-white bg-gradient-to-r from-purple-600/20 to-pink-500/20 border border-purple-500/20'
                        : 'text-white/60 hover:text-white hover:bg-white/5'
                      }`}
                  >
                    <FaComments />
                    <span>Messages</span>
                  </Link>
                )}
              </nav>

              {isAuthenticated ? (
                <div className="mt-8 space-y-2">
                  <Link to="/create" className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white text-sm font-semibold rounded-xl">
                    <FaPlus /> <span>Create Content</span>
                  </Link>
                  <Link to="/user" className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm text-white/60 hover:text-white hover:bg-white/5">
                    <FaUser /> <span>Profile</span>
                  </Link>
                  <button
                    onClick={() => { logout(); navigate('/'); }}
                    className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10"
                  >
                    <FaSignOutAlt /> <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="mt-8 space-y-2">
                  <Link to="/Login" className="w-full flex items-center justify-center px-4 py-3 rounded-xl text-sm font-medium text-white/70 border border-white/10 hover:bg-white/5">
                    Sign In
                  </Link>
                  <Link to="/Signin" className="w-full flex items-center justify-center px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white text-sm font-semibold rounded-xl">
                    Get Started
                  </Link>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Spacer */}
      <div className="h-16" />
    </>
  );
};

export default Header;
