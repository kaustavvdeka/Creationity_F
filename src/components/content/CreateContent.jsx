import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaLaughSquint, FaBookOpen, FaFeatherAlt, FaHeart,
  FaPalette, FaSpinner, FaArrowLeft, FaImage
} from 'react-icons/fa';
import contentService from '../../services/contentService';

const CreateContent = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams(); // for editing
  const [loading, setLoading] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const [formData, setFormData] = useState({
    type: 'joke',
    title: '',
    content: '',
    description: '',
    category: '',
    tags: '',
    imageFile: null,
    imagePreview: null,
  });

  // If editing, load content
  useEffect(() => {
    if (!isAuthenticated) { navigate('/Login'); return; }
    if (id) {
      setIsEdit(true);
      loadContent(id);
    }
  }, [id, isAuthenticated]);

  const loadContent = async (contentId) => {
    try {
      const data = await contentService.getContentForEdit(contentId);
      const c = data.content;
      setFormData({
        type: c.type,
        title: c.title,
        content: c.content || '',
        description: c.description || '',
        category: c.category || '',
        tags: c.tags?.join(', ') || '',
        imageFile: null,
        imagePreview: c.imageUrl || null,
      });
    } catch (err) {
      console.error('Load error:', err);
      navigate('/my-content');
    }
  };

  const types = [
    { value: 'joke', label: 'Joke', icon: <FaLaughSquint />, color: 'from-amber-400 to-orange-500' },
    { value: 'story', label: 'Story', icon: <FaBookOpen />, color: 'from-emerald-400 to-green-500' },
    { value: 'poem', label: 'Poem', icon: <FaFeatherAlt />, color: 'from-violet-400 to-purple-500' },
    { value: 'pickup-line', label: 'Pickup Line', icon: <FaHeart />, color: 'from-rose-400 to-pink-500' },
    { value: 'drawing', label: 'Drawing', icon: <FaPalette />, color: 'from-cyan-400 to-blue-500' },
  ];

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFormData({
      ...formData,
      imageFile: file,
      imagePreview: URL.createObjectURL(file),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const tagsArray = formData.tags
        ? formData.tags.split(',').map(t => t.trim()).filter(t => t)
        : [];

      if (formData.type === 'drawing') {
        const fd = new FormData();
        fd.append('title', formData.title);
        fd.append('description', formData.description);
        fd.append('category', formData.category || 'Art');
        fd.append('tags', JSON.stringify(tagsArray));
        if (formData.imageFile) fd.append('image', formData.imageFile);

        if (isEdit) {
          await contentService.updateDrawing(id, fd);
        } else {
          if (!formData.imageFile) { alert('Please select an image'); setLoading(false); return; }
          await contentService.uploadDrawing(fd);
        }
      } else {
        const body = {
          type: formData.type,
          title: formData.title,
          content: formData.content,
          category: formData.category,
          tags: tagsArray,
        };

        if (isEdit) {
          await contentService.updateContent(id, body);
        } else {
          await contentService.createContent(body);
        }
      }

      navigate('/my-content');
    } catch (err) {
      console.error('Submit error:', err);
      alert(err.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      <div className="aurora-bg" />

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-white/5 text-white/60 hover:text-white transition-colors">
            <FaArrowLeft />
          </button>
          <h1 className="text-3xl font-bold font-['Poppins'] text-white">
            {isEdit ? 'Edit' : 'Create'} <span className="gradient-text">Content</span>
          </h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card-static p-8"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Type Selector */}
            {!isEdit && (
              <div>
                <label className="block text-sm font-medium text-white/60 mb-3">Content Type</label>
                <div className="grid grid-cols-5 gap-2">
                  {types.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, type: t.value })}
                      className={`p-3 rounded-xl text-center transition-all ${formData.type === t.value
                          ? `bg-gradient-to-br ${t.color} text-white shadow-lg`
                          : 'bg-white/5 text-white/40 hover:bg-white/10'
                        }`}
                    >
                      <div className="text-lg mb-1">{t.icon}</div>
                      <div className="text-xs font-medium">{t.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-white/60 mb-2">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="input-dark"
                placeholder="Give your creation a title..."
                required
              />
            </div>

            {/* Content or Image */}
            {formData.type === 'drawing' ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-white/60 mb-2">Image</label>
                  <label className="flex flex-col items-center justify-center w-full h-48 rounded-2xl border-2 border-dashed border-white/10 hover:border-purple-500/30 cursor-pointer transition-all bg-white/2">
                    {formData.imagePreview ? (
                      <img src={formData.imagePreview} alt="Preview" className="max-h-44 max-w-full object-contain rounded-xl" />
                    ) : (
                      <div className="text-center">
                        <FaImage className="text-3xl text-white/20 mx-auto mb-2" />
                        <p className="text-sm text-white/40">Click to upload</p>
                        <p className="text-xs text-white/20 mt-1">PNG, JPG, GIF up to 10MB</p>
                      </div>
                    )}
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/60 mb-2">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="input-dark resize-none"
                    rows={3}
                    placeholder="Describe your artwork..."
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="block text-sm font-medium text-white/60 mb-2">Content</label>
                <textarea
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  className="input-dark resize-none"
                  rows={8}
                  placeholder="Write your content..."
                  required
                />
              </div>
            )}

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-white/60 mb-2">Category</label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="input-dark"
                placeholder="e.g., Funny, Romantic, Art..."
                required
              />
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-white/60 mb-2">Tags</label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                className="input-dark"
                placeholder="comma, separated, tags"
              />
              <p className="text-xs text-white/20 mt-1">Separate tags with commas</p>
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base disabled:opacity-50">
              {loading ? (
                <span className="flex items-center justify-center">
                  <FaSpinner className="animate-spin mr-2" />
                  {isEdit ? 'Updating...' : 'Publishing...'}
                </span>
              ) : (
                isEdit ? 'Update Content' : 'Publish Content'
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default CreateContent;