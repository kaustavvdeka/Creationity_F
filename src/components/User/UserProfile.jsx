import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaHeart, FaEye, FaFileAlt, FaUserPlus, FaUserCheck,
    FaSpinner, FaCheckCircle, FaEnvelope, FaArrowLeft, FaUserFriends
} from 'react-icons/fa';
import contentService from '../../services/contentService';

const API_BASE = import.meta.env.VITE_API_URL || 'https://creationity-backend.onrender.com/api';

const UserProfile = () => {
    const { username } = useParams();
    const { user, token, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [recentContent, setRecentContent] = useState([]);
    const [loading, setLoading] = useState(true);
    const [followLoading, setFollowLoading] = useState(false);
    const [isFollowing, setIsFollowing] = useState(false);
    const [error, setError] = useState(null);

    // Redirect to own profile if viewing self
    useEffect(() => {
        if (user && user.username === username) {
            navigate('/user');
            return;
        }
        loadProfile();
    }, [username, user]);

    const loadProfile = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await fetch(`${API_BASE}/user/profile/${username}`, {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });

            if (!res.ok) {
                if (res.status === 404) {
                    setError('User not found');
                } else {
                    setError('Failed to load profile');
                }
                return;
            }

            const data = await res.json();
            setProfile(data.user);
            setRecentContent(data.recentContent || []);

            // Check if current user follows this user
            if (user && data.user.followers) {
                setIsFollowing(data.user.followers.some(f =>
                    (typeof f === 'string' ? f : f._id) === user._id
                ));
            }
        } catch (err) {
            setError('Failed to load profile');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleFollow = async () => {
        if (!isAuthenticated) { navigate('/Login'); return; }
        setFollowLoading(true);
        try {
            const res = await fetch(`${API_BASE}/user/follow/${profile._id}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setIsFollowing(data.isFollowing);
                setProfile(prev => ({
                    ...prev,
                    followersCount: data.followersCount
                }));
            }
        } catch (err) {
            console.error('Follow error:', err);
        } finally {
            setFollowLoading(false);
        }
    };

    const handleMessage = () => {
        if (!isAuthenticated) { navigate('/Login'); return; }
        navigate(`/messages?to=${profile.username}`);
    };

    const typeConfig = {
        poem: { emoji: '✍️', color: 'from-violet-400 to-purple-500', textColor: 'text-violet-300' },
        story: { emoji: '📖', color: 'from-emerald-400 to-green-500', textColor: 'text-emerald-300' },
        joke: { emoji: '😂', color: 'from-amber-400 to-orange-500', textColor: 'text-amber-300' },
        'pickup-line': { emoji: '💕', color: 'from-rose-400 to-pink-500', textColor: 'text-rose-300' },
        drawing: { emoji: '🎨', color: 'from-cyan-400 to-blue-500', textColor: 'text-cyan-300' },
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center relative">
                <div className="aurora-bg" />
                <div className="glass-card-static p-8 text-center">
                    <FaSpinner className="animate-spin text-3xl text-purple-400 mx-auto mb-3" />
                    <p className="text-white/50">Loading profile...</p>
                </div>
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div className="min-h-screen flex items-center justify-center relative">
                <div className="aurora-bg" />
                <div className="glass-card-static p-8 text-center max-w-md">
                    <h2 className="text-xl font-bold text-white mb-3">{error || 'User not found'}</h2>
                    <button onClick={() => navigate(-1)} className="btn-primary">
                        <FaArrowLeft className="mr-2" /> Go Back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen relative pb-8">
            <div className="aurora-bg" />

            <div className="relative z-10 max-w-2xl mx-auto px-4">
                {/* Back Button */}
                <div className="pt-6 pb-2">
                    <button onClick={() => navigate(-1)} className="text-white/40 hover:text-white/70 transition-colors flex items-center space-x-2 text-sm">
                        <FaArrowLeft size={12} />
                        <span>Back</span>
                    </button>
                </div>

                {/* Profile Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card-static p-8 text-center"
                >
                    {/* Avatar */}
                    <div className="relative inline-block mb-5">
                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 p-0.5">
                            <div className="w-full h-full rounded-full bg-[#111] flex items-center justify-center overflow-hidden">
                                {profile.avatar ? (
                                    <img src={profile.avatar} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-3xl font-bold text-white">{profile.username?.charAt(0).toUpperCase()}</span>
                                )}
                            </div>
                        </div>
                        {profile.isVerified && (
                            <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center border-2 border-[#111]">
                                <FaCheckCircle className="text-white text-[10px]" />
                            </div>
                        )}
                    </div>

                    <h1 className="text-2xl font-bold text-white font-['Poppins'] mb-1">@{profile.username}</h1>
                    {profile.bio && <p className="text-white/60 text-sm max-w-md mx-auto mb-4">{profile.bio}</p>}

                    {/* Stats */}
                    <div className="flex justify-center space-x-6 mb-5">
                        <div className="text-center">
                            <p className="text-white font-bold text-lg">{profile.followersCount || 0}</p>
                            <p className="text-white/40 text-xs">Followers</p>
                        </div>
                        <div className="text-center">
                            <p className="text-white font-bold text-lg">{profile.followingCount || 0}</p>
                            <p className="text-white/40 text-xs">Following</p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-center space-x-3">
                        <button
                            onClick={handleFollow}
                            disabled={followLoading}
                            className={`px-6 py-2.5 rounded-2xl font-semibold text-sm flex items-center transition-all ${isFollowing
                                ? 'bg-white/10 text-white/70 hover:bg-red-500/20 hover:text-red-400 border border-white/10'
                                : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg hover:shadow-purple-500/20'
                                }`}
                        >
                            {followLoading ? (
                                <FaSpinner className="animate-spin mr-2" />
                            ) : isFollowing ? (
                                <FaUserCheck className="mr-2" />
                            ) : (
                                <FaUserPlus className="mr-2" />
                            )}
                            {isFollowing ? 'Following' : 'Follow'}
                        </button>
                        <button
                            onClick={handleMessage}
                            className="px-6 py-2.5 rounded-2xl font-semibold text-sm flex items-center bg-white/5 text-white/70 hover:bg-white/10 border border-white/10 transition-all"
                        >
                            <FaEnvelope className="mr-2" /> Message
                        </button>
                    </div>
                </motion.div>

                {/* Recent Content */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mt-6"
                >
                    <h2 className="text-lg font-bold text-white mb-4 font-['Poppins']">Recent Content</h2>

                    {recentContent.length > 0 ? (
                        <div className="space-y-3">
                            {recentContent.map((item, i) => {
                                const config = typeConfig[item.type] || typeConfig.poem;
                                return (
                                    <motion.div
                                        key={item._id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        className="glass-card-static p-5 relative overflow-hidden cursor-pointer hover:bg-white/[0.04] transition-all"
                                        onClick={() => navigate(`/${item.type === 'pickup-line' ? 'pickupline' : item.type}`)}
                                    >
                                        <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${config.color}`} />
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 mr-4">
                                                <div className="flex items-center space-x-2 mb-2">
                                                    <span className="text-sm">{config.emoji}</span>
                                                    <span className="text-xs text-white/30 capitalize">{item.type.replace('-', ' ')}</span>
                                                </div>
                                                <h3 className="text-white font-semibold mb-1">{item.title}</h3>
                                                <p className="text-white/40 text-sm line-clamp-2">{item.content?.substring(0, 100)}...</p>
                                            </div>
                                            <div className="flex items-center space-x-3 text-white/30 text-xs">
                                                <span className="flex items-center space-x-1">
                                                    <FaHeart size={10} />
                                                    <span>{item.likeCount || 0}</span>
                                                </span>
                                                <span className="flex items-center space-x-1">
                                                    <FaEye size={10} />
                                                    <span>{item.views || 0}</span>
                                                </span>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="glass-card-static p-8 text-center">
                            <FaFileAlt className="text-3xl text-white/20 mx-auto mb-3" />
                            <p className="text-white/40 text-sm">No public content yet</p>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

export default UserProfile;
