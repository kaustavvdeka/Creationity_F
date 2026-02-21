import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaHeart, FaEye, FaSpinner, FaPlus, FaArrowRight, FaArrowLeft,
  FaEdit, FaTrash, FaUserPlus
} from 'react-icons/fa';
import contentService from '../../services/contentService';

const Poem = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [likeAnimation, setLikeAnimation] = useState(false);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [contentToDelete, setContentToDelete] = useState(null);

  useEffect(() => { loadContent(); }, []);

  const loadContent = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await contentService.getAllContent({ type: 'poem' });
      const sorted = (data.content || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setContent(sorted);
    } catch (err) {
      setError('Failed to load poems. Please try again.');
    } finally { setLoading(false); }
  };

  const handleLike = async (id) => {
    if (!isAuthenticated) { navigate('/Login'); return; }
    try {
      await contentService.toggleLike(id);
      setLikeAnimation(true);
      setTimeout(() => setLikeAnimation(false), 600);
      loadContent();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async () => {
    if (!contentToDelete) return;
    try {
      await contentService.deleteContent(contentToDelete.id);
      loadContent();
      if (currentIndex >= content.length - 1) setCurrentIndex(Math.max(0, content.length - 2));
    } catch (err) { console.error(err); }
    finally { setShowDeletePopup(false); setContentToDelete(null); }
  };

  const next = () => { setDirection(1); setCurrentIndex((i) => (i === content.length - 1 ? 0 : i + 1)); };
  const prev = () => { setDirection(-1); setCurrentIndex((i) => (i === 0 ? content.length - 1 : i - 1)); };

  const cardVariants = {
    enter: (dir) => ({ x: dir > 0 ? 300 : -300, opacity: 0, scale: 0.9, rotateY: dir > 0 ? 15 : -15 }),
    center: { x: 0, opacity: 1, scale: 1, rotateY: 0, transition: { type: 'spring', stiffness: 200, damping: 25 } },
    exit: (dir) => ({ x: dir < 0 ? 300 : -300, opacity: 0, scale: 0.9, rotateY: dir < 0 ? 15 : -15, transition: { duration: 0.2 } }),
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <div className="aurora-bg" />
        <div className="glass-card-static p-8 text-center">
          <FaSpinner className="animate-spin text-3xl text-violet-400 mx-auto mb-3" />
          <p className="text-white/50">Loading poems...</p>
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
            <span className="text-violet-400">✍️</span>{' '}
            <span className="bg-gradient-to-r from-violet-400 to-purple-500 bg-clip-text text-transparent">Poems</span>
          </h1>
          <p className="text-white/40 text-sm">
            {content.length > 0 ? `${currentIndex + 1} of ${content.length} poems` : 'No poems yet'}
          </p>

          {isAuthenticated && (
            <div className="flex justify-center gap-3 mt-4">
              <button onClick={() => navigate('/create')} className="btn-primary text-sm px-5 py-2.5">
                <FaPlus className="mr-2" /> Write a Poem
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
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-400 to-purple-500 rounded-t-3xl" />

                  {/* Header */}
                  <div className="flex items-center justify-between mb-5">
                    <span className="badge badge-purple">
                      <span className="mr-1">✍️</span> Poem
                    </span>

                    {user && currentItem.author?._id === user._id && (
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
                  <h2 className="text-2xl sm:text-3xl font-bold text-white mb-5 leading-tight font-['Poppins']">
                    {currentItem.title}
                  </h2>

                  {/* Poem Content — italic for verse */}
                  <div className="text-white/70 leading-loose whitespace-pre-line max-h-72 overflow-y-auto overflow-fade text-base italic font-serif">
                    {currentItem.content}
                  </div>

                  {/* Tags */}
                  {currentItem.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-5">
                      {currentItem.tags.map((tag, i) => (
                        <span key={i} className="text-xs text-violet-300/50 bg-violet-500/10 px-2.5 py-1 rounded-full">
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
                    <button
                      onClick={() => navigate(`/user/${currentItem.author?.username}`)}
                      className="text-right hover:opacity-80 transition-opacity"
                    >
                      <p className="text-sm font-semibold text-violet-300">@{currentItem.author?.username}</p>
                      <p className="text-xs text-white/30">
                        {new Date(currentItem.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                    </button>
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
                      className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-6 bg-gradient-to-r from-violet-500 to-purple-500' : 'w-1.5 bg-white/20'}`}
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
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
              <span className="text-2xl">✍️</span>
            </div>
            <h3 className="text-xl font-bold text-white mb-2 font-['Poppins']">No Poems Yet</h3>
            <p className="text-white/40 mb-6">Express yourself through verse!</p>
            <button onClick={() => navigate(isAuthenticated ? '/create' : '/Login')} className="btn-primary">
              {isAuthenticated ? 'Write First Poem' : 'Login to Share'}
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
              <h3 className="text-lg font-bold text-white mb-2">Delete Poem?</h3>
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

export default Poem;