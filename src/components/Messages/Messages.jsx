import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaArrowLeft, FaPaperPlane, FaSpinner, FaSearch,
    FaComments, FaCircle, FaUserPlus
} from 'react-icons/fa';

const API_BASE = import.meta.env.VITE_API_URL || 'https://creationity-backend.onrender.com/api';

const Messages = () => {
    const { user, token, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sendingMessage, setSendingMessage] = useState(false);
    const [showNewChat, setShowNewChat] = useState(false);
    const [newChatUsername, setNewChatUsername] = useState('');
    const [error, setError] = useState('');
    const messagesEndRef = useRef(null);
    const pollRef = useRef(null);

    useEffect(() => {
        if (!isAuthenticated) { navigate('/Login'); return; }
        loadConversations();

        // Check for ?to= param (from "Message" button on profiles)
        const toUser = searchParams.get('to');
        if (toUser) {
            startConversation(toUser);
        }

        return () => { if (pollRef.current) clearInterval(pollRef.current); };
    }, [isAuthenticated]);

    // Poll for new messages when a conversation is active
    useEffect(() => {
        if (pollRef.current) clearInterval(pollRef.current);
        if (activeConversation) {
            pollRef.current = setInterval(() => {
                loadMessages(activeConversation._id, true);
            }, 5000);
        }
        return () => { if (pollRef.current) clearInterval(pollRef.current); };
    }, [activeConversation]);

    // Scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const apiFetch = useCallback(async (url, options = {}) => {
        const res = await fetch(`${API_BASE}${url}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                ...options.headers
            }
        });
        return res.json();
    }, [token]);

    const loadConversations = async () => {
        try {
            setLoading(true);
            const data = await apiFetch('/messages/conversations');
            if (data.success) {
                setConversations(data.conversations);
            }
        } catch (err) {
            console.error('Load conversations error:', err);
        } finally {
            setLoading(false);
        }
    };

    const loadMessages = async (conversationId, silent = false) => {
        try {
            const data = await apiFetch(`/messages/conversation/${conversationId}`);
            if (data.success) {
                setMessages(data.messages);
                if (!silent) loadConversations(); // refresh unread counts
            }
        } catch (err) {
            console.error('Load messages error:', err);
        }
    };

    const selectConversation = async (conv) => {
        setActiveConversation(conv);
        setError('');
        await loadMessages(conv._id);
    };

    const startConversation = async (username) => {
        try {
            setError('');
            const data = await apiFetch('/messages/conversation/start', {
                method: 'POST',
                body: JSON.stringify({ username })
            });

            if (data.success) {
                setActiveConversation(data.conversation);
                await loadMessages(data.conversation._id);
                await loadConversations();
                setShowNewChat(false);
                setNewChatUsername('');
            } else {
                setError(data.message || 'Could not start conversation');
            }
        } catch (err) {
            setError('Failed to start conversation');
        }
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeConversation) return;

        setSendingMessage(true);
        try {
            const data = await apiFetch('/messages/send', {
                method: 'POST',
                body: JSON.stringify({
                    content: newMessage.trim(),
                    receiverUsername: activeConversation.otherUser.username
                })
            });

            if (data.success) {
                setNewMessage('');
                await loadMessages(activeConversation._id);
                loadConversations();
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to send message');
        } finally {
            setSendingMessage(false);
        }
    };

    const formatTime = (date) => {
        const d = new Date(date);
        const now = new Date();
        const diff = now - d;

        if (diff < 60000) return 'now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
        if (diff < 86400000) return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    if (!isAuthenticated) return null;

    return (
        <div className="min-h-screen relative">
            <div className="aurora-bg" />

            <div className="relative z-10 max-w-4xl mx-auto px-4 py-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                        <button onClick={() => navigate(-1)} className="text-white/40 hover:text-white/70 transition-colors">
                            <FaArrowLeft size={16} />
                        </button>
                        <h1 className="text-2xl font-bold text-white font-['Poppins']">
                            <span className="text-cyan-400">💬</span> Messages
                        </h1>
                    </div>
                    <button
                        onClick={() => setShowNewChat(true)}
                        className="btn-primary text-sm px-4 py-2"
                    >
                        <FaUserPlus className="mr-2" /> New Chat
                    </button>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ minHeight: '75vh' }}>
                    {/* Conversations List */}
                    <div className="glass-card-static p-3 overflow-y-auto" style={{ maxHeight: '75vh' }}>
                        {loading ? (
                            <div className="flex justify-center py-10">
                                <FaSpinner className="animate-spin text-xl text-cyan-400" />
                            </div>
                        ) : conversations.length === 0 ? (
                            <div className="text-center py-10">
                                <FaComments className="text-3xl text-white/20 mx-auto mb-3" />
                                <p className="text-white/40 text-sm">No conversations yet</p>
                                <p className="text-white/30 text-xs mt-1">Start a chat with someone!</p>
                            </div>
                        ) : (
                            <div className="space-y-1">
                                {conversations.map((conv) => (
                                    <button
                                        key={conv._id}
                                        onClick={() => selectConversation(conv)}
                                        className={`w-full p-3 rounded-2xl text-left flex items-center space-x-3 transition-all ${activeConversation?._id === conv._id
                                            ? 'bg-white/10 border border-white/10'
                                            : 'hover:bg-white/5'
                                            }`}
                                    >
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 p-0.5 flex-shrink-0">
                                            <div className="w-full h-full rounded-full bg-[#111] flex items-center justify-center overflow-hidden">
                                                {conv.otherUser?.avatar ? (
                                                    <img src={conv.otherUser.avatar} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-sm font-bold text-white">{conv.otherUser?.username?.charAt(0).toUpperCase()}</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between">
                                                <p className="text-sm font-semibold text-white truncate">@{conv.otherUser?.username}</p>
                                                {conv.lastMessage?.createdAt && (
                                                    <span className="text-[10px] text-white/30 flex-shrink-0 ml-2">
                                                        {formatTime(conv.lastMessage.createdAt)}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <p className="text-xs text-white/40 truncate">
                                                    {conv.lastMessage?.content || 'Start chatting...'}
                                                </p>
                                                {conv.unreadCount > 0 && (
                                                    <span className="flex-shrink-0 ml-2 w-5 h-5 rounded-full bg-cyan-500 text-white text-[10px] font-bold flex items-center justify-center">
                                                        {conv.unreadCount}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Chat Area */}
                    <div className="md:col-span-2 glass-card-static flex flex-col" style={{ maxHeight: '75vh' }}>
                        {activeConversation ? (
                            <>
                                {/* Chat Header */}
                                <div className="p-4 border-b border-white/5 flex items-center space-x-3">
                                    <button
                                        onClick={() => setActiveConversation(null)}
                                        className="md:hidden text-white/40 hover:text-white/70"
                                    >
                                        <FaArrowLeft size={14} />
                                    </button>
                                    <div
                                        className="flex items-center space-x-3 cursor-pointer hover:opacity-80"
                                        onClick={() => navigate(`/user/${activeConversation.otherUser?.username}`)}
                                    >
                                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 p-0.5">
                                            <div className="w-full h-full rounded-full bg-[#111] flex items-center justify-center overflow-hidden">
                                                {activeConversation.otherUser?.avatar ? (
                                                    <img src={activeConversation.otherUser.avatar} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-sm font-bold text-white">{activeConversation.otherUser?.username?.charAt(0).toUpperCase()}</span>
                                                )}
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-white">@{activeConversation.otherUser?.username}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Messages */}
                                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                    {messages.map((msg, i) => {
                                        const isOwn = msg.sender?._id === user?._id || msg.sender === user?._id;
                                        return (
                                            <motion.div
                                                key={msg._id || i}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                                            >
                                                <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${isOwn
                                                    ? 'bg-gradient-to-r from-purple-500/80 to-pink-500/80 text-white rounded-br-md'
                                                    : 'bg-white/5 text-white/80 rounded-bl-md border border-white/5'
                                                    }`}>
                                                    <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                                                    <p className={`text-[10px] mt-1 ${isOwn ? 'text-white/50' : 'text-white/30'}`}>
                                                        {formatTime(msg.createdAt)}
                                                    </p>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Message Input */}
                                <form onSubmit={sendMessage} className="p-4 border-t border-white/5">
                                    {error && <p className="text-red-400 text-xs mb-2">{error}</p>}
                                    <div className="flex space-x-2">
                                        <input
                                            type="text"
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            placeholder="Type a message..."
                                            className="input-dark flex-1 text-sm"
                                            maxLength={2000}
                                        />
                                        <button
                                            type="submit"
                                            disabled={sendingMessage || !newMessage.trim()}
                                            className="btn-primary px-4 py-2.5 disabled:opacity-30"
                                        >
                                            {sendingMessage ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
                                        </button>
                                    </div>
                                </form>
                            </>
                        ) : (
                            <div className="flex-1 flex items-center justify-center">
                                <div className="text-center">
                                    <FaComments className="text-5xl text-white/10 mx-auto mb-4" />
                                    <p className="text-white/40 text-lg font-['Poppins']">Select a conversation</p>
                                    <p className="text-white/20 text-sm mt-1">or start a new chat</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* New Chat Modal */}
            <AnimatePresence>
                {showNewChat && (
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
                            <FaUserPlus className="text-3xl text-cyan-400 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-white mb-4">New Conversation</h3>
                            {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
                            <input
                                type="text"
                                value={newChatUsername}
                                onChange={(e) => setNewChatUsername(e.target.value)}
                                placeholder="Enter username..."
                                className="input-dark text-center mb-4"
                                onKeyDown={(e) => { if (e.key === 'Enter' && newChatUsername.trim()) startConversation(newChatUsername.trim()); }}
                            />
                            <div className="flex space-x-3">
                                <button onClick={() => { setShowNewChat(false); setError(''); setNewChatUsername(''); }} className="btn-secondary flex-1">
                                    Cancel
                                </button>
                                <button
                                    onClick={() => { if (newChatUsername.trim()) startConversation(newChatUsername.trim()); }}
                                    className="btn-primary flex-1"
                                    disabled={!newChatUsername.trim()}
                                >
                                    Start Chat
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Messages;
