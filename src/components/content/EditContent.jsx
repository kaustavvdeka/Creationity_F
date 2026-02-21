import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import { 
  FaSpinner, 
  FaSave, 
  FaArrowLeft,
  FaTimes,
  FaPalette,
  FaLaugh,
  FaBookOpen,
  FaHeart,
  FaImage,
  FaCheckCircle,
  FaTag,
  FaGlobe,
  FaLock
} from "react-icons/fa";
import contentService from "../../services/contentService";

const EditContent = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [content, setContent] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    type: "",
    category: "",
    tags: "",
    description: "",
    isPublic: true
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/Login');
      return;
    }
    loadContent();
  }, [id, isAuthenticated]);

  const loadContent = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get all content and find the specific one
      const response = await contentService.getAllContent();
      const foundContent = response.content.find(item => item._id === id);
      
      if (!foundContent) {
        throw new Error('Content not found');
      }

      // Check if user is the author
      if (foundContent.author._id !== user._id) {
        throw new Error('You can only edit your own content');
      }

      setContent(foundContent);
      
      // Set form data
      setFormData({
        title: foundContent.title || "",
        content: foundContent.content || "",
        type: foundContent.type || "",
        category: foundContent.category || "",
        tags: foundContent.tags ? foundContent.tags.join(', ') : "",
        description: foundContent.description || "",
        isPublic: foundContent.isPublic !== false
      });

      // Set image preview if it's a drawing
      if (foundContent.type === 'drawing' && foundContent.imageUrl) {
        setImagePreview(foundContent.imageUrl);
      }

    } catch (error) {
      console.error('Error loading content:', error);
      setError(error.message || 'Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, GIF)');
      return;
    }

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      setError('Image size should be less than 10MB');
      return;
    }

    setImageFile(file);
    setError(null);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(content?.imageUrl || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || (!formData.content.trim() && formData.type !== 'drawing')) {
      setError('Please fill in all required fields');
      return;
    }

    setSaving(true);
    setError(null);
    
    try {
      if (formData.type === 'drawing') {
        // Handle drawing update
        if (imageFile) {
          const updateFormData = new FormData();
          updateFormData.append('title', formData.title);
          updateFormData.append('description', formData.description);
          updateFormData.append('category', formData.category);
          updateFormData.append('tags', formData.tags);
          updateFormData.append('isPublic', formData.isPublic.toString());
          updateFormData.append('image', imageFile);

          await contentService.updateDrawing(id, updateFormData);
        } else {
          // Update without new image
          await contentService.updateContent(id, {
            title: formData.title,
            description: formData.description,
            category: formData.category,
            tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
            isPublic: formData.isPublic
          });
        }
      } else {
        // Handle regular content update
        await contentService.updateContent(id, {
          title: formData.title,
          content: formData.content,
          category: formData.category,
          tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
          isPublic: formData.isPublic
        });
      }

      // Show success popup
      setShowSuccess(true);
      
      // Auto navigate after 2 seconds
      setTimeout(() => {
        navigate(-1);
      }, 2000);
      
    } catch (error) {
      console.error('Error updating content:', error);
      setError(error.message || 'Failed to update content');
    } finally {
      setSaving(false);
    }
  };

  const getTypeIcon = (type) => {
    const icons = {
      joke: <FaLaugh className="text-white text-xl" />,
      story: <FaBookOpen className="text-white text-xl" />,
      poem: <FaHeart className="text-white text-xl" />,
      'pickup-line': <FaHeart className="text-white text-xl" />,
      drawing: <FaPalette className="text-white text-xl" />
    };
    return icons[type] || <FaBookOpen className="text-white text-xl" />;
  };

  const getTypeGradient = (type) => {
    const gradients = {
      joke: "from-yellow-400 to-orange-500",
      story: "from-green-400 to-emerald-500",
      poem: "from-purple-400 to-pink-500",
      'pickup-line': "from-red-400 to-pink-500",
      drawing: "from-blue-400 to-cyan-500"
    };
    return gradients[type] || "from-purple-400 to-pink-500";
  };

  const getTypeBgColor = (type) => {
    const bgColors = {
      joke: "bg-yellow-100 border-yellow-200 text-yellow-800",
      story: "bg-green-100 border-green-200 text-green-800",
      poem: "bg-purple-100 border-purple-200 text-purple-800",
      'pickup-line': "bg-red-100 border-red-200 text-red-800",
      drawing: "bg-blue-100 border-blue-200 text-blue-800"
    };
    return bgColors[type] || "bg-purple-100 border-purple-200 text-purple-800";
  };

  if (loading) {
    return (
      <div className="relative min-h-screen">
        {/* Background particles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${Math.random() * 4 + 2}px`,
                height: `${Math.random() * 4 + 2}px`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${Math.random() * 4 + 4}s`
              }}
            />
          ))}
        </div>

        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="glass-card p-8 text-center card-hover">
            <FaSpinner className="animate-spin text-4xl text-purple-600 mx-auto mb-4" />
            <p className="text-xl text-gray-600 font-medium">Loading content...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !loading) {
    return (
      <div className="relative min-h-screen">
        {/* Background particles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${Math.random() * 4 + 2}px`,
                height: `${Math.random() * 4 + 2}px`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${Math.random() * 4 + 4}s`
              }}
            />
          ))}
        </div>

        <div className="relative z-10 min-h-screen flex flex-col items-center justify-center">
          <div className="glass-card p-8 text-center max-w-md card-hover">
            <div className="w-16 h-16 bg-gradient-to-r from-red-400 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <FaTimes className="text-white text-2xl" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">{error}</h2>
            <button
              onClick={() => navigate(-1)}
              className="btn-3d px-6 py-3 text-base font-semibold mt-3"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      {/* Background particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${Math.random() * 4 + 2}px`,
              height: `${Math.random() * 4 + 2}px`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${Math.random() * 4 + 4}s`
            }}
          />
        ))}
      </div>

      {/* 3D Background Image */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-transparent to-pink-900/20"></div>
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-10 background-3d"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1557683316-973673baf926?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2029&q=80')`,
            transform: 'perspective(1000px) rotateX(5deg) scale(1.1)',
            filter: 'blur(1px)'
          }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-purple-500/5 to-transparent"></div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <section className="text-center py-6">
          <div className="space-y-4">
            <div className="flex items-center justify-center mb-4">
              <div className={`w-16 h-16 bg-gradient-to-br ${getTypeGradient(formData.type)} rounded-2xl flex items-center justify-center shadow-lg`}>
                {getTypeIcon(formData.type)}
              </div>
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold gradient-text font-['Poppins']">
              Edit Your {formData.type.charAt(0).toUpperCase() + formData.type.slice(1)}
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Refine and perfect your amazing creation
            </p>
          </div>

          <div className="flex justify-center mt-6 space-x-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300"
            >
              <FaArrowLeft className="mr-2" />
              Go Back
            </button>
          </div>
        </section>

        {/* Edit Form */}
        <section className="flex-1 flex items-center justify-center px-4 pb-16">
          <div className="w-full max-w-2xl">
            <form onSubmit={handleSubmit} className="glass-card p-8 space-y-6 card-hover">
              {/* Type Indicator */}
              <div className="flex items-center justify-center mb-2">
                <span className={`px-4 py-2 ${getTypeBgColor(formData.type)} text-sm font-bold rounded-full border-2 shadow-sm`}>
                  {formData.type.charAt(0).toUpperCase() + formData.type.slice(1)}
                </span>
              </div>

              {/* Title */}
              <div className="group">
                <label className="block text-sm font-semibold text-gray-800 mb-3">
                  Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 glass-card border-2 border-white/50 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 group-hover:border-purple-300"
                  placeholder="Enter a captivating title..."
                  required
                />
              </div>

              {/* Content/Description based on type */}
              {formData.type === 'drawing' ? (
                <>
                  {/* Image Upload/Preview */}
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-800 mb-3">
                      Drawing Image
                    </label>
                    <div className="space-y-4">
                      {imagePreview && (
                        <div className="relative group/image">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="w-full max-h-64 object-contain rounded-xl shadow-lg border-2 border-white/50 transition-all duration-300 group-hover/image:border-purple-300"
                          />
                          <button
                            type="button"
                            onClick={removeImage}
                            className="absolute top-3 right-3 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-all duration-300 hover:scale-110 shadow-lg"
                          >
                            <FaTimes size={14} />
                          </button>
                        </div>
                      )}
                      <label className="flex items-center justify-center px-6 py-6 glass-card border-2 border-dashed border-white/50 rounded-xl cursor-pointer hover:border-purple-400 transition-all duration-300 group/upload">
                        <FaImage className="text-gray-400 mr-3 text-lg group-hover/upload:text-purple-500 transition-colors" />
                        <span className="text-gray-600 group-hover/upload:text-purple-700 transition-colors">
                          {imageFile ? 'Change Image' : 'Upload New Image'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Description for drawings */}
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-800 mb-3">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows="4"
                      className="w-full px-4 py-3 glass-card border-2 border-white/50 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 group-hover:border-purple-300 resize-vertical"
                      placeholder="Describe your drawing, inspiration, or story behind it..."
                    />
                  </div>
                </>
              ) : (
                /* Content for other types */
                <div className="group">
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Content *
                  </label>
                  <textarea
                    name="content"
                    value={formData.content}
                    onChange={handleInputChange}
                    rows="8"
                    className="w-full px-4 py-3 glass-card border-2 border-white/50 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 group-hover:border-purple-300 resize-vertical"
                    placeholder="Write your amazing content here... Let your creativity shine!"
                    required
                  />
                </div>
              )}

              {/* Category */}
              <div className="group">
                <label className="block text-sm font-semibold text-gray-800 mb-3">
                  Category *
                </label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 glass-card border-2 border-white/50 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 group-hover:border-purple-300"
                  placeholder="e.g., Funny, Romantic, Inspirational, Adventure..."
                  required
                />
              </div>

              {/* Tags */}
              <div className="group">
                <label className="block text-sm font-semibold text-gray-800 mb-3 flex items-center">
                  <FaTag className="mr-2 text-purple-500" />
                  Tags
                </label>
                <input
                  type="text"
                  name="tags"
                  value={formData.tags}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 glass-card border-2 border-white/50 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 group-hover:border-purple-300"
                  placeholder="funny, love, inspirational, adventure (separate with commas)"
                />
                <p className="text-xs text-gray-500 mt-2 flex items-center">
                  💡 Separate tags with commas to help others discover your content
                </p>
              </div>

              {/* Privacy */}
              <div className="flex items-center p-4 glass-card rounded-xl border-2 border-white/50 group hover:border-purple-300 transition-all duration-300">
                <input
                  type="checkbox"
                  name="isPublic"
                  checked={formData.isPublic}
                  onChange={handleInputChange}
                  className="w-5 h-5 text-purple-600 bg-white/50 border-white/50 rounded focus:ring-purple-500"
                />
                <label className="ml-3 text-sm font-semibold text-gray-800 flex items-center">
                  {formData.isPublic ? (
                    <>
                      <FaGlobe className="text-green-500 mr-2" />
                      Public - Visible to everyone
                    </>
                  ) : (
                    <>
                      <FaLock className="text-gray-500 mr-2" />
                      Private - Only visible to you
                    </>
                  )}
                </label>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-4 bg-red-50 border-2 border-red-200 rounded-xl backdrop-blur-sm">
                  <p className="text-red-700 text-sm font-medium">{error}</p>
                </div>
              )}

              {/* Submit Buttons */}
              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-gray-500 to-gray-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300 flex items-center justify-center hover:scale-105"
                >
                  <FaTimes className="mr-2" />
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
                >
                  {saving ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <FaSave className="mr-2" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>

      {/* Success Popup */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-card p-8 max-w-md w-full mx-auto transform scale-95 animate-scaleIn text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <FaCheckCircle className="text-white text-3xl" />
            </div>
            
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              Successfully Updated!
            </h3>
            
            <p className="text-gray-600 mb-6">
              Your {formData.type} has been updated successfully. Redirecting you back...
            </p>

            <div className="w-24 h-1 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full mx-auto mb-4 animate-pulse"></div>
            
            <button
              onClick={() => navigate(-1)}
              className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300"
            >
              Go Back Now
            </button>
          </div>
        </div>
      )}

      {/* Add CSS for new classes */}
      <style jsx>{`
        .particle {
          position: absolute;
          background: linear-gradient(135deg, #a855f7, #ec4899);
          border-radius: 50%;
          opacity: 0.3;
          animation: float 8s ease-in-out infinite;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        .background-3d {
          transform-style: preserve-3d;
        }
        .card-hover {
          transition: all 0.3s ease;
        }
        .card-hover:hover {
          transform: translateY(-2px);
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out;
        }
        .resize-vertical {
          resize: vertical;
        }
      `}</style>
    </div>
  );
};

export default EditContent;