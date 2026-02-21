import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import {
  FaPlus, FaHeart, FaEye, FaEdit, FaTrash, FaSpinner,
  FaArrowRight, FaArrowLeft, FaPalette, FaTimes
} from 'react-icons/fa';
import contentService from '../../services/contentService';

const AllContent = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [contentToDelete, setContentToDelete] = useState(null);
  const [likeAnimation, setLikeAnimation] = useState(false);
  const [direction, setDirection] = useState(0);

  useEffect(() => { loadContent(); }, []);

  const loadContent = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await contentService.getAllContent();
      const sorted = response.content.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setContent(sorted);
    } catch (err) {
      setError('Failed to load content. Please log in or try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (contentId) => {
    if (!isAuthenticated) { navigate('/Login'); return; }
    try {
      await contentService.toggleLike(contentId);
      setLikeAnimation(true);
      setTimeout(() => setLikeAnimation(false), 600);
      loadContent();
    } catch (err) {
      console.error('Error toggling like:', err);
    }
  };

  const handleDelete = async () => {
    if (!contentToDelete) return;
    try {
      await contentService.deleteContent(contentToDelete.id);
      loadContent();
      if (currentIndex >= content.length - 1) setCurrentIndex(Math.max(0, content.length - 2));
    } catch (err) {
      console.error('Error deleting:', err);
    } finally {
      setShowDeletePopup(false);
      setContentToDelete(null);
    }
  };

  const next = () => { setDirection(1); setCurrentIndex((i) => (i === content.length - 1 ? 0 : i + 1)); };
  const prev = () => { setDirection(-1); setCurrentIndex((i) => (i === 0 ? content.length - 1 : i - 1)); };

  const getTypeStyle = (type) => {
    const styles = {
      joke: { gradient: 'from-amber-400 to-orange-500', icon: '😂', badge: 'badge-yellow' },
      story: { gradient: 'from-emerald-400 to-green-500', icon: '📖', badge: 'badge-green' },
      poem: { gradient: 'from-violet-400 to-purple-500', icon: '✍️', badge: 'badge-purple' },
      'pickup-line': { gradient: 'from-rose-400 to-pink-500', icon: '💕', badge: 'badge-pink' },
      drawing: { gradient: 'from-cyan-400 to-blue-500', icon: '🎨', badge: 'badge-cyan' },
    };
    return styles[type] || styles.poem;
  };

  const getImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    const backendURL = import.meta.env.VITE_BACKEND_URL || 'https://creationity-backend.onrender.com';
    return `${backendURL}${url}`;
  };

  const cardVariants = {
    enter: (dir) => ({ x: dir > 0 ? 300 : -300, opacity: 0, scale: 0.9 }),
    center: { x: 0, opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 200, damping: 25 } },
    exit: (dir) => ({ x: dir < 0 ? 300 : -300, opacity: 0, scale: 0.9, transition: { duration: 0.2 } }),
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <div className="aurora-bg" />
        <div className="glass-card-static p-8 text-center">
          <FaSpinner className="animate-spin text-3xl text-purple-400 mx-auto mb-3" />
          <p className="text-white/50">Loading content...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <div className="aurora-bg" />
        <div className="glass-card-static p-8 text-center max-w-md">
          <h2 className="text-xl font-bold text-white mb-3">{error}</h2>
          <button onClick={loadContent} className="btn-primary">Try Again</button>
        </div>
      </div>
    );
  }

  const currentItem = content[currentIndex];

  return (
    <div className="min-h-screen relative pb-8">
      <div className="aurora-bg" />

      <div className="relative z-10 max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="text-center py-8">
          <h1 className="text-3xl font-bold font-['Poppins'] text-white mb-2">
            <span className="gradient-text">Explore</span>
          </h1>
          <p className="text-white/40 text-sm">
            {content.length > 0 ? `${currentIndex + 1} of ${content.length}` : 'No content yet'}
          </p>

          {isAuthenticated && (
            <div className="flex justify-center gap-3 mt-4">
              <button onClick={() => navigate('/create')} className="btn-primary text-sm px-5 py-2.5">
                <FaPlus className="mr-2" /> Create
              </button>
              <button onClick={() => navigate('/drawing')} className="btn-secondary text-sm px-5 py-2.5">
                <FaPalette className="mr-2" /> Upload Art
              </button>
            </div>
          )}
        </div>

        {/* Content Card */}
        {content.length > 0 ? (
          <>
            <div className="relative overflow-hidden" style={{ minHeight: '60vh' }}>
              <AnimatePresence custom={direction} mode="wait">
                <motion.div
                  key={currentIndex}
                  custom={direction}
                  variants={cardVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.1}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -80) next();
                    else if (info.offset.x > 80) prev();
                  }}
                  className="glass-card-static p-6 sm:p-8 relative cursor-grab active:cursor-grabbing"
                >
                  {/* Type indicator bar */}
                  <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${getTypeStyle(currentItem.type).gradient} rounded-t-3xl`} />

                  {/* Header */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center space-x-2">
                      <span className={`${getTypeStyle(currentItem.type).badge} badge`}>
                        <span className="mr-1">{getTypeStyle(currentItem.type).icon}</span>
                        {currentItem.type.charAt(0).toUpperCase() + currentItem.type.slice(1).replace('-', ' ')}
                      </span>
                      {currentItem.category && (
                        <span className="text-xs text-white/30 bg-white/5 px-2.5 py-1 rounded-full">
                          {currentItem.category}
                        </span>
                      )}
                    </div>

                    {user && currentItem.author._id === user._id && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => navigate(`/edit/${currentItem._id}`)}
                          className="p-2 rounded-xl bg-white/5 text-white/40 hover:text-blue-400 hover:bg-blue-500/10 transition-all"
                        >
                          <FaEdit size={14} />
                        </button>
                        <button
                          onClick={() => { setContentToDelete({ id: currentItem._id, title: currentItem.title }); setShowDeletePopup(true); }}
                          className="p-2 rounded-xl bg-white/5 text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        >
                          <FaTrash size={14} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Title */}
                  <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4 leading-tight font-['Poppins']">
                    {currentItem.title}
                  </h2>

                  {/* Content */}
                  {currentItem.type === 'drawing' ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-center">
                        <img
                          src={getImageUrl(currentItem.imageUrl)}
                          alt={currentItem.title}
                          className="max-h-72 max-w-full object-contain rounded-2xl"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      </div>
                      {currentItem.description && (
                        <p className="text-white/50 text-center text-sm">{currentItem.description}</p>
                      )}
                    </div>
                  ) : (
                    <div className="text-white/70 leading-relaxed whitespace-pre-line max-h-64 overflow-y-auto overflow-fade text-base">
                      {currentItem.content}
                    </div>
                  )}

                  {/* Tags */}
                  {currentItem.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {currentItem.tags.map((tag, i) => (
                        <span key={i} className="text-xs text-white/30 bg-white/5 px-2.5 py-1 rounded-full">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-5 mt-5 border-t border-white/5">
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={() => handleLike(currentItem._id)}
                        className={`flex items-center space-x-1.5 transition-all duration-300 ${currentItem.likes?.includes(user?._id)
                          ? 'text-red-400'
                          : 'text-white/40 hover:text-red-400'
                          } ${likeAnimation ? 'animate-heartBeat' : ''}`}
                      >
                        <FaHeart size={16} />
                        <span className="text-sm font-semibold">{currentItem.likeCount || 0}</span>
                      </button>
                      <div className="flex items-center space-x-1.5 text-white/30">
                        <FaEye size={16} />
                        <span className="text-sm font-semibold">{currentItem.views || 0}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-white/70">@{currentItem.author.username}</p>
                      <p className="text-xs text-white/30">
                        {new Date(currentItem.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Navigation */}
            <div className="flex justify-center items-center space-x-4 mt-6">
              <button onClick={prev} className="p-3 rounded-full bg-white/5 text-white/60 hover:text-white hover:bg-white/10 transition-all border border-white/5">
                <FaArrowLeft size={18} />
              </button>
              <div className="flex space-x-1.5">
                {content.slice(Math.max(0, currentIndex - 2), Math.min(content.length, currentIndex + 3)).map((_, i) => {
                  const idx = Math.max(0, currentIndex - 2) + i;
                  return (
                    <div
                      key={idx}
                      className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-6 bg-gradient-to-r from-purple-500 to-pink-500' : 'w-1.5 bg-white/20'
                        }`}
                    />
                  );
                })}
              </div>
              <button onClick={next} className="p-3 rounded-full bg-white/5 text-white/60 hover:text-white hover:bg-white/10 transition-all border border-white/5">
                <FaArrowRight size={18} />
              </button>
            </div>
          </>
        ) : (
          <div className="glass-card-static p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <FaPlus className="text-white text-xl" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2 font-['Poppins']">No Content Yet</h3>
            <p className="text-white/40 mb-6">Be the first to share!</p>
            <button onClick={() => navigate(isAuthenticated ? '/create' : '/Login')} className="btn-primary">
              {isAuthenticated ? 'Create First Post' : 'Login to Share'}
            </button>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      <AnimatePresence>
        {showDeletePopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card-static p-8 max-w-sm w-full text-center"
            >
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-red-500/20 border border-red-500/30 flex items-center justify-center">
                <FaTrash className="text-red-400 text-lg" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Delete Content?</h3>
              <p className="text-white/40 text-sm mb-6">
                "{contentToDelete?.title}" will be permanently removed.
              </p>
              <div className="flex space-x-3">
                <button onClick={() => { setShowDeletePopup(false); setContentToDelete(null); }} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button onClick={handleDelete} className="flex-1 px-4 py-2.5 bg-red-500/80 hover:bg-red-500 text-white font-semibold rounded-2xl transition-all">
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AllContent;