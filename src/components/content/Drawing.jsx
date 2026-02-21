import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { FaHeart, FaEye, FaSpinner, FaPlus, FaImage } from 'react-icons/fa';
import contentService from '../../services/contentService';

const Drawing = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadContent(); }, []);

  const loadContent = async () => {
    try {
      setLoading(true);
      const data = await contentService.getAllContent({ type: 'drawing' });
      setContent(data.content || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleLike = async (id) => {
    if (!isAuthenticated) { navigate('/Login'); return; }
    try { await contentService.toggleLike(id); loadContent(); } catch (err) { console.error(err); }
  };

  const getImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    const backendURL = import.meta.env.VITE_BACKEND_URL || 'https://creationity-backend.onrender.com';
    return `${backendURL}${url}`;
  };

  return (
    <div className="min-h-screen relative">
      <div className="aurora-bg" />
      <div className="relative z-10 max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold font-['Poppins'] text-white"><span className="text-cyan-400">🎨</span> Drawings</h1>
            <p className="text-white/40 text-sm mt-1">{content.length} artworks</p>
          </div>
          {isAuthenticated && (
            <button onClick={() => navigate('/create')} className="btn-primary text-sm"><FaPlus className="mr-2" /> Upload</button>
          )}
        </div>
        {loading ? (
          <div className="flex justify-center py-20"><FaSpinner className="animate-spin text-2xl text-cyan-400" /></div>
        ) : content.length === 0 ? (
          <div className="glass-card-static p-12 text-center">
            <h3 className="text-xl font-bold text-white mb-2">No drawings yet</h3>
            <p className="text-white/40 mb-6">Share your art with the community!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {content.map((item, i) => (
              <motion.div key={item._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card-static overflow-hidden group">
                <div className="h-0.5 bg-gradient-to-r from-cyan-400 to-blue-500" />
                {/* Image */}
                <div className="aspect-square bg-black/30 flex items-center justify-center overflow-hidden">
                  {item.imageUrl ? (
                    <img
                      src={getImageUrl(item.imageUrl)}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  ) : (
                    <FaImage className="text-4xl text-white/10" />
                  )}
                </div>
                {/* Info */}
                <div className="p-5">
                  <h3 className="text-base font-bold text-white mb-1 line-clamp-1">{item.title}</h3>
                  {item.description && <p className="text-white/40 text-sm mb-3 line-clamp-2">{item.description}</p>}
                  <div className="flex items-center justify-between text-white/30 text-xs">
                    <div className="flex items-center space-x-3">
                      <button onClick={() => handleLike(item._id)} className={`flex items-center space-x-1 transition-colors ${item.likes?.includes(user?._id) ? 'text-red-400' : 'hover:text-red-400'}`}>
                        <FaHeart size={12} /><span>{item.likeCount || 0}</span>
                      </button>
                      <span className="flex items-center space-x-1"><FaEye size={12} /><span>{item.views || 0}</span></span>
                    </div>
                    <span>@{item.author?.username}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Drawing;