const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://creationity-backend.onrender.com/api';

class ContentService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  getAuthHeaders() {
    const token = localStorage.getItem('authToken');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  // Get all content with filters
  async getAllContent(filters = {}) {
    try {
      const params = new URLSearchParams();

      // Add filters to params
      Object.keys(filters).forEach(key => {
        if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
          params.append(key, filters[key]);
        }
      });

      const url = `${this.baseURL}/content?${params}`;
      console.log('🔍 Making request to:', url);

      const response = await fetch(url, {
        method: 'GET',
        headers: this.getAuthHeaders(),
        credentials: 'include'
      });

      console.log('📊 Response status:', response.status);

      if (!response.ok) {
        let errorMessage = `HTTP Error: ${response.status} ${response.statusText}`;

        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
          console.error('❌ Error details:', errorData);
        } catch (e) {
          const errorText = await response.text();
          console.error('❌ Error response text:', errorText);
        }

        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ Successfully fetched data:', data);
      return data;

    } catch (error) {
      console.error('💥 Fetch error in getAllContent:', error);
      throw error;
    }
  }

  // Get content for editing
  async getContentForEdit(id) {
    try {
      console.log('📝 Fetching content for editing:', id);

      const url = `${this.baseURL}/content/edit/${id}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getAuthHeaders(),
        credentials: 'include'
      });

      console.log('📊 Edit response status:', response.status);

      if (!response.ok) {
        let errorMessage = `Failed to fetch content: ${response.status} ${response.statusText}`;

        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
          console.error('❌ Edit fetch error details:', errorData);
        } catch (e) {
          const errorText = await response.text();
          console.error('❌ Edit fetch error response text:', errorText);
        }

        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log('✅ Content fetched for editing:', result);
      return result;

    } catch (error) {
      console.error('💥 Error in getContentForEdit:', error);
      throw error;
    }
  }

  // Upload drawing with image
  async uploadDrawing(formData) {
    try {
      console.log('🖼️ Starting image upload...');

      const token = localStorage.getItem('authToken');
      const url = `${this.baseURL}/content/upload-drawing`;

      console.log('📤 Upload URL:', url);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
        credentials: 'include'
      });

      console.log('📊 Upload response status:', response.status);

      if (!response.ok) {
        let errorMessage = `Upload failed: ${response.status} ${response.statusText}`;
        let errorData = null;

        try {
          errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
          console.error('❌ Upload error details:', errorData);
        } catch (e) {
          const errorText = await response.text();
          console.error('❌ Upload error response text:', errorText);
        }

        // Create error with validation details
        const error = new Error(errorMessage);
        if (errorData && errorData.errors) {
          error.errors = errorData.errors;
        }
        throw error;
      }

      const result = await response.json();
      console.log('✅ Image uploaded successfully:', result);
      return result;

    } catch (error) {
      console.error('💥 Upload error in uploadDrawing:', error);
      throw error;
    }
  }

  // Update drawing with new image
  async updateDrawing(id, formData) {
    try {
      console.log('🖼️ Starting drawing update...');

      const token = localStorage.getItem('authToken');
      const url = `${this.baseURL}/content/${id}/update-drawing`;

      console.log('📤 Update URL:', url);

      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
        credentials: 'include'
      });

      console.log('📊 Update response status:', response.status);

      if (!response.ok) {
        let errorMessage = `Update failed: ${response.status} ${response.statusText}`;
        let errorData = null;

        try {
          errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
          console.error('❌ Update error details:', errorData);
        } catch (e) {
          const errorText = await response.text();
          console.error('❌ Update error response text:', errorText);
        }

        // Create error with validation details
        const error = new Error(errorMessage);
        if (errorData && errorData.errors) {
          error.errors = errorData.errors;
        }
        throw error;
      }

      const result = await response.json();
      console.log('✅ Drawing updated successfully:', result);
      return result;

    } catch (error) {
      console.error('💥 Update error in updateDrawing:', error);
      throw error;
    }
  }

  // Get content by type and category
  async getContentByTypeAndCategory(type, category, page = 1, limit = 10) {
    const response = await fetch(
      `${this.baseURL}/content/${type}/${category}?page=${page}&limit=${limit}`
    );
    if (!response.ok) {
      throw new Error('Failed to fetch content');
    }
    return response.json();
  }

  // Get trending content
  async getTrendingContent(type, limit = 10) {
    const response = await fetch(
      `${this.baseURL}/content/trending/${type}?limit=${limit}`
    );
    if (!response.ok) {
      throw new Error('Failed to fetch trending content');
    }
    return response.json();
  }

  // Get single content item
  async getContentById(id) {
    const response = await fetch(`${this.baseURL}/content/item/${id}`);
    if (!response.ok) {
      throw new Error('Failed to fetch content');
    }
    return response.json();
  }

  // Create new content
  async createContent(contentData) {
    const response = await fetch(`${this.baseURL}/content`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(contentData)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create content');
    }
    return response.json();
  }

  // Update content
  async updateContent(id, contentData) {
    try {
      console.log('📝 Starting content update...');

      const url = `${this.baseURL}/content/${id}`;
      console.log('📤 Update URL:', url);
      console.log('📦 Update data:', contentData);

      const response = await fetch(url, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(contentData),
        credentials: 'include'
      });

      console.log('📊 Update response status:', response.status);

      if (!response.ok) {
        let errorMessage = `Update failed: ${response.status} ${response.statusText}`;
        let errorData = null;

        try {
          errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
          console.error('❌ Update error details:', errorData);
        } catch (e) {
          const errorText = await response.text();
          console.error('❌ Update error response text:', errorText);
        }

        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log('✅ Content updated successfully:', result);
      return result;

    } catch (error) {
      console.error('💥 Update error in updateContent:', error);
      throw error;
    }
  }

  // Delete content
  async deleteContent(id) {
    const response = await fetch(`${this.baseURL}/content/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete content');
    }
    return response.json();
  }

  // Like/unlike content
  async toggleLike(id) {
    const response = await fetch(`${this.baseURL}/content/${id}/like`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to toggle like');
    }
    return response.json();
  }

  // Get user's content
  // async getUserContent(filters = {}) {
  //   const params = new URLSearchParams();
  //   Object.keys(filters).forEach(key => {
  //     if (filters[key] !== undefined && filters[key] !== null) {
  //       params.append(key, filters[key]);
  //     }
  //   });

  //   const response = await fetch(`${this.baseURL}/content/user/me?${params}`, {
  //     headers: this.getAuthHeaders()
  //   });

  //   if (!response.ok) {
  //     throw new Error('Failed to fetch user content');
  //   }
  //   return response.json();
  // }
  // Get user's content - FIXED VERSION
  // In contentService.js - FIXED getUserContent method
  async getUserContent(filters = {}) {
    try {
      const params = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key] !== undefined && filters[key] !== null) {
          params.append(key, filters[key]);
        }
      });

      // CORRECTED ENDPOINT - use /user/content instead of /content/user/me
      const url = `${this.baseURL}/user/content?${params}`;
      console.log('🔍 Making request to user content:', url);
      console.log('🔑 Auth token present:', !!localStorage.getItem('authToken'));

      const response = await fetch(url, {
        method: 'GET',
        headers: this.getAuthHeaders(),
        credentials: 'include'
      });

      console.log('📊 User content response status:', response.status);
      console.log('📊 Response ok:', response.ok);

      if (!response.ok) {
        let errorMessage = `HTTP Error: ${response.status} ${response.statusText}`;

        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
          console.error('❌ User content error details:', errorData);
        } catch (e) {
          const errorText = await response.text();
          console.error('❌ User content error response text:', errorText);
        }

        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ User content data received:', data);
      return data;

    } catch (error) {
      console.error('💥 Fetch error in getUserContent:', error);

      // Check if it's a network error
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        throw new Error('Cannot connect to server. Please make sure the backend is running.');
      }

      throw error;
    }
  }
  // Get user's liked content
  async getLikedContent(page = 1, limit = 10) {
    const response = await fetch(
      `${this.baseURL}/user/liked?page=${page}&limit=${limit}`,
      {
        headers: this.getAuthHeaders()
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch liked content');
    }
    return response.json();
  }

  // Get user statistics
  // async getUserStats() {
  //   const response = await fetch(`${this.baseURL}/user/stats`, {
  //     headers: this.getAuthHeaders()
  //   });

  //   if (!response.ok) {
  //     throw new Error('Failed to fetch user statistics');
  //   }
  //   return response.json();
  // }
  // Get user statistics - FIXED
  async getUserStats() {
    try {
      const url = `${this.baseURL}/user/stats`;
      console.log('📊 Making request to user stats:', url);

      const response = await fetch(url, {
        method: 'GET',
        headers: this.getAuthHeaders(),
        credentials: 'include'
      });

      console.log('📊 User stats response status:', response.status);

      if (!response.ok) {
        let errorMessage = `HTTP Error: ${response.status} ${response.statusText}`;

        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
          console.error('❌ User stats error details:', errorData);
        } catch (e) {
          const errorText = await response.text();
          console.error('❌ User stats error response text:', errorText);
        }

        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ User stats data received:', data);
      return data;

    } catch (error) {
      console.error('💥 Fetch error in getUserStats:', error);
      throw error;
    }
  }

  // Get public user profile
  async getPublicProfile(username) {
    const response = await fetch(`${this.baseURL}/user/profile/${username}`);
    if (!response.ok) {
      throw new Error('Failed to fetch user profile');
    }
    return response.json();
  }

  // Get drawings by category
  async getDrawingsByCategory(category, page = 1, limit = 10) {
    const response = await fetch(
      `${this.baseURL}/content/drawings/category/${category}?page=${page}&limit=${limit}`
    );
    if (!response.ok) {
      throw new Error('Failed to fetch drawings by category');
    }
    return response.json();
  }

  // Search drawings by tags
  async searchDrawingsByTags(tags, page = 1, limit = 10) {
    const tagsParam = Array.isArray(tags) ? tags.join(',') : tags;
    const response = await fetch(
      `${this.baseURL}/content/drawings/search?tags=${tagsParam}&page=${page}&limit=${limit}`
    );
    if (!response.ok) {
      throw new Error('Failed to search drawings');
    }
    return response.json();
  }
}

export default new ContentService();