import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaEdit, FaSave, FaTimes, FaCamera, FaHeart, FaEye,
  FaFileAlt, FaSpinner, FaCheckCircle, FaUserFriends,
  FaEnvelope, FaSignOutAlt, FaTrash
} from 'react-icons/fa';
import contentService from '../../services/contentService';

const User = () => {
  const { user, isAuthenticated, updateProfile, uploadAvatar, logout } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ username: '', bio: '' });
  const [stats, setStats] = useState({ totalContent: 0, totalLikes: 0, totalViews: 0, followersCount: 0, followingCount: 0 });
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) { navigate('/Login'); return; }
    loadStats();
    if (user) setEditData({ username: user.username || '', bio: user.bio || '' });
  }, [isAuthenticated, user]);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await contentService.getUserStats();
      setStats(data.stats || data);
    } catch (err) {
      console.error('Stats error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaveLoading(true);
    setError('');
    try {
      await updateProfile(editData);
      setIsEditing(false);
    } catch (err) {
      setError(err.message);
      console.error('Save error:', err);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be less than 10MB');
      return;
    }

    // Preview
    const reader = new FileReader();
    reader.onload = (e) => setAvatarPreview(e.target.result);
    reader.readAsDataURL(file);

    // Upload to Cloudinary
    setAvatarUploading(true);
    setError('');
    try {
      await uploadAvatar(file);
      setAvatarPreview(null);
    } catch (err) {
      setError(err.message);
      setAvatarPreview(null);
      console.error('Avatar upload error:', err);
    } finally {
      setAvatarUploading(false);
    }
  };

  if (!user) return null;

  const statItems = [
    { label: 'Posts', value: stats.totalContent || 0, icon: <FaFileAlt />, color: 'text-purple-400' },
    { label: 'Likes', value: stats.totalLikes || 0, icon: <FaHeart />, color: 'text-pink-400' },
    { label: 'Views', value: stats.totalViews || 0, icon: <FaEye />, color: 'text-cyan-400' },
    { label: 'Followers', value: stats.followersCount || 0, icon: <FaUserFriends />, color: 'text-amber-400' },
    { label: 'Following', value: stats.followingCount || 0, icon: <FaUserFriends />, color: 'text-emerald-400' },
  ];

  return (
    <div className="min-h-screen relative">
      <div className="aurora-bg" />

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-8">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card-static p-8 text-center"
        >
          {/* Avatar */}
          <div className="relative inline-block mb-6">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 p-0.5">
              <div className="w-full h-full rounded-full bg-[#111] flex items-center justify-center overflow-hidden relative">
                {avatarUploading && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
                    <FaSpinner className="animate-spin text-white text-xl" />
                  </div>
                )}
                {(avatarPreview || user.avatar) ? (
                  <img src={avatarPreview || user.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl font-bold text-white">{user.username?.charAt(0).toUpperCase()}</span>
                )}
              </div>
            </div>
            <label className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-lg">
              <FaCamera className="text-white text-sm" />
              <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
            </label>
            {user.isVerified && (
              <div className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center border-2 border-[#111]">
                <FaCheckCircle className="text-white text-xs" />
              </div>
            )}
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20"
              >
                <p className="text-sm text-red-400">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Info */}
          {isEditing ? (
            <div className="space-y-4 max-w-sm mx-auto">
              <input
                type="text"
                value={editData.username}
                onChange={(e) => setEditData({ ...editData, username: e.target.value })}
                className="input-dark text-center"
                placeholder="Username"
              />
              <textarea
                value={editData.bio}
                onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                className="input-dark text-center resize-none"
                rows={3}
                placeholder="Tell us about yourself..."
              />
              <div className="flex space-x-3">
                <button onClick={() => { setIsEditing(false); setError(''); }} className="btn-secondary flex-1">
                  <FaTimes className="mr-2" /> Cancel
                </button>
                <button onClick={handleSave} disabled={saveLoading} className="btn-primary flex-1">
                  {saveLoading ? <FaSpinner className="animate-spin mr-2" /> : <FaSave className="mr-2" />}
                  Save
                </button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-white font-['Poppins'] mb-1">@{user.username}</h1>
              <p className="text-white/40 text-sm mb-2">{user.email}</p>
              {user.bio && <p className="text-white/60 text-sm max-w-md mx-auto mb-4">{user.bio}</p>}
              <button onClick={() => setIsEditing(true)} className="btn-ghost text-white/50">
                <FaEdit className="mr-2" /> Edit Profile
              </button>
            </>
          )}
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-5 gap-2 mt-6"
        >
          {statItems.map((stat) => (
            <div key={stat.label} className="glass-card-static p-4 text-center">
              <div className={`text-lg mb-1.5 ${stat.color}`}>{stat.icon}</div>
              <p className="text-lg font-bold text-white">{stat.value}</p>
              <p className="text-[10px] text-white/40 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6 space-y-3"
        >
          <button onClick={() => navigate('/my-content')} className="w-full glass-card-static p-4 flex items-center justify-between text-left group">
            <div className="flex items-center space-x-3">
              <FaFileAlt className="text-purple-400" />
              <span className="text-white/80 font-medium">My Content</span>
            </div>
            <span className="text-white/30 group-hover:text-white/60 transition-colors">→</span>
          </button>
          <button onClick={() => navigate('/create')} className="w-full glass-card-static p-4 flex items-center justify-between text-left group">
            <div className="flex items-center space-x-3">
              <FaEdit className="text-pink-400" />
              <span className="text-white/80 font-medium">Create New Content</span>
            </div>
            <span className="text-white/30 group-hover:text-white/60 transition-colors">→</span>
          </button>
          <button onClick={() => navigate('/messages')} className="w-full glass-card-static p-4 flex items-center justify-between text-left group">
            <div className="flex items-center space-x-3">
              <FaEnvelope className="text-cyan-400" />
              <span className="text-white/80 font-medium">Messages</span>
            </div>
            <span className="text-white/30 group-hover:text-white/60 transition-colors">→</span>
          </button>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="w-full glass-card-static p-4 flex items-center space-x-3 text-left text-red-400 hover:text-red-300 transition-colors"
          >
            <FaSignOutAlt />
            <span>Sign Out</span>
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default User;