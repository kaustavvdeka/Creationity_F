import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaEdit, FaTrash, FaHeart, FaEye, FaPlus, FaSpinner, FaTimes } from 'react-icons/fa';
import contentService from '../../services/contentService';

const MyContent = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!isAuthenticated) { navigate('/Login'); return; }
    loadContent();
  }, [isAuthenticated]);

  const loadContent = async () => {
    try {
      setLoading(true);
      const data = await contentService.getUserContent();
      setContent(data.content || []);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await contentService.deleteContent(id);
      loadContent();
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setDeleteId(null);
    }
  };

  const getTypeStyle = (type) => {
    const styles = {
      joke: { gradient: 'from-amber-400 to-orange-500', badge: 'badge-yellow' },
      story: { gradient: 'from-emerald-400 to-green-500', badge: 'badge-green' },
      poem: { gradient: 'from-violet-400 to-purple-500', badge: 'badge-purple' },
      'pickup-line': { gradient: 'from-rose-400 to-pink-500', badge: 'badge-pink' },
      drawing: { gradient: 'from-cyan-400 to-blue-500', badge: 'badge-cyan' },
    };
    return styles[type] || styles.poem;
  };

  const filtered = filter === 'all' ? content : content.filter(c => c.type === filter);
  const types = ['all', ...new Set(content.map(c => c.type))];

  return (
    <div className="min-h-screen relative">
      <div className="aurora-bg" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold font-['Poppins'] text-white mb-1">
              My <span className="gradient-text">Content</span>
            </h1>
            <p className="text-white/40 text-sm">{content.length} creations</p>
          </div>
          <button onClick={() => navigate('/create')} className="btn-primary text-sm">
            <FaPlus className="mr-2" /> Create
          </button>
        </div>

        {/* Filters */}
        {content.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {types.map((type) => (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === type
                    ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white'
                    : 'bg-white/5 text-white/50 hover:text-white hover:bg-white/10'
                  }`}
              >
                {type === 'all' ? 'All' : type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' ')}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <FaSpinner className="animate-spin text-2xl text-purple-400" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-card-static p-12 text-center">
            <h3 className="text-xl font-bold text-white mb-2">No content yet</h3>
            <p className="text-white/40 mb-6">Start creating and sharing!</p>
            <button onClick={() => navigate('/create')} className="btn-primary">
              Create First Post
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((item, i) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card-static p-5 relative overflow-hidden group"
              >
                <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${getTypeStyle(item.type).gradient}`} />

                <div className="flex items-start justify-between mb-3">
                  <span className={`${getTypeStyle(item.type).badge} badge text-xs`}>
                    {item.type.replace('-', ' ')}
                  </span>
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => navigate(`/edit/${item._id}`)}
                      className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-blue-400 transition-colors"
                    >
                      <FaEdit size={12} />
                    </button>
                    <button
                      onClick={() => setDeleteId(item._id)}
                      className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-red-400 transition-colors"
                    >
                      <FaTrash size={12} />
                    </button>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">{item.title}</h3>
                <p className="text-white/40 text-sm line-clamp-2 mb-3">
                  {item.type === 'drawing' ? item.description : item.content}
                </p>

                <div className="flex items-center justify-between text-white/30 text-xs">
                  <div className="flex space-x-3">
                    <span className="flex items-center space-x-1"><FaHeart /><span>{item.likeCount || 0}</span></span>
                    <span className="flex items-center space-x-1"><FaEye /><span>{item.views || 0}</span></span>
                  </div>
                  <span>{new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Modal */}
      <AnimatePresence>
        {deleteId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="glass-card-static p-8 max-w-sm w-full text-center"
            >
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-red-500/20 border border-red-500/30 flex items-center justify-center">
                <FaTrash className="text-red-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Delete this post?</h3>
              <p className="text-white/40 text-sm mb-6">This action cannot be undone.</p>
              <div className="flex space-x-3">
                <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button>
                <button onClick={() => handleDelete(deleteId)} className="flex-1 px-4 py-2.5 bg-red-500/80 hover:bg-red-500 text-white font-semibold rounded-2xl transition-all">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MyContent;