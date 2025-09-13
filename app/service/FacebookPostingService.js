// FacebookPostingService.js
class FacebookPostingService {
  constructor() {
    this.baseURL = 'http://localhost:3000/auth'; // Your backend URL for auth
    this.backendURL = 'http://localhost:3000'; // Backend URL for file uploads
    this.facebookGraphURL = 'https://graph.facebook.com/v23.0';
  }

  /**
   * Get user's Facebook pages directly from Facebook Graph API
   * This method can work with Facebook SDK or direct API calls
   * @param {string} userAccessToken - User access token from Facebook
   * @param {string} userId - Facebook user ID (can be 'me' for current user)
   */
  async getUserPages(userAccessToken, userId = 'me') {
    console.log('📄 Fetching user pages from Facebook Graph API...');
    
    try {
      // Try using Facebook SDK first if available
      if (process.client && window.FB) {
        return new Promise((resolve, reject) => {
          window.FB.api(`/${userId}/accounts`, { access_token: userAccessToken }, (response) => {
            if (response && !response.error) {
              const pages = (response.data || []).map(page => ({
                id: page.id,
                name: page.name,
                access_token: page.access_token,
                category: page.category,
                tasks: page.tasks || []
              }));
              
              console.log('📄 Facebook pages response (SDK):', { pages });
              resolve({ pages });
            } else {
              console.error('❌ Facebook SDK error:', response.error);
              reject(new Error(response.error?.message || 'Failed to fetch pages via Facebook SDK'));
            }
          });
        });
      }
      
      // Fallback to direct API call
      const url = `${this.facebookGraphURL}/${userId}/accounts?access_token=${userAccessToken}`;
      
      const response = await fetch(url, {
        method: 'GET',
      });

      const data = await response.json();
      console.log('📄 Facebook pages response (API):', data);

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to fetch user pages from Facebook');
      }

      // Transform the response to match our expected format
      const pages = (data.data || []).map(page => ({
        id: page.id,
        name: page.name,
        access_token: page.access_token,
        category: page.category,
        tasks: page.tasks || []
      }));

      return { pages };
    } catch (error) {
      console.error('❌ User pages fetch failed:', error);
      throw error;
    }
  }

  /**
   * Get Facebook user access token from the current session
   * This uses Facebook SDK if available
   */
  async getCurrentUserAccessToken() {
    console.log('🔑 Getting current user access token...');
    
    if (process.client && window.FB) {
      return new Promise((resolve, reject) => {
        window.FB.getLoginStatus((response) => {
          if (response.status === 'connected') {
            console.log('🔑 User is connected, access token available');
            resolve(response.authResponse.accessToken);
          } else {
            console.log('🔑 User not connected to Facebook');
            reject(new Error('User not connected to Facebook'));
          }
        });
      });
    }
    
    throw new Error('Facebook SDK not available');
  }

  /**
   * Login with Facebook SDK and request necessary permissions
   */
  async loginWithFacebook() {
    console.log('🔐 Initiating Facebook login...');
    
    if (process.client && window.FB) {
      return new Promise((resolve, reject) => {
        window.FB.login((response) => {
          if (response.authResponse) {
            console.log('✅ Facebook login successful');
            resolve({
              accessToken: response.authResponse.accessToken,
              userID: response.authResponse.userID,
              status: response.status
            });
          } else {
            console.log('❌ Facebook login failed or cancelled');
            reject(new Error('Facebook login failed or was cancelled'));
          }
        }, {
          scope: 'pages_show_list,pages_manage_posts,pages_read_engagement'
        });
      });
    }
    
    throw new Error('Facebook SDK not available');
  }

  /**
   * Check what permissions are currently granted using Facebook SDK
   */
  async checkCurrentPermissions() {
    console.log('🔍 Checking current Facebook permissions...');
    
    if (process.client && window.FB) {
      return new Promise((resolve, reject) => {
        window.FB.api('/me/permissions', (response) => {
          if (response && !response.error) {
            const permissions = response.data || [];
            const grantedPermissions = permissions
              .filter(p => p.status === 'granted')
              .map(p => p.permission);
            
            console.log('🔍 Current permissions:', grantedPermissions);
            resolve(grantedPermissions);
          } else {
            console.error('❌ Failed to check permissions:', response.error);
            reject(new Error(response.error?.message || 'Failed to check permissions'));
          }
        });
      });
    }
    
    throw new Error('Facebook SDK not available');
  }

  /**
   * Post text content to Facebook page
   * @param {string} pageId - Facebook page ID
   * @param {string} pageAccessToken - Page access token
   * @param {object} postData - Post data
   * @param {string} postData.message - Post message text
   * @param {string} [postData.link] - Optional link to include
   * @param {boolean} [postData.published=true] - Whether to publish immediately
   * @param {string} [postData.scheduled_publish_time] - Schedule publish time (Unix timestamp)
   * @param {object} [postData.targeting] - Audience targeting options
   */
  async postToPage(pageId, pageAccessToken, postData) {
    console.log('📝 Posting to Facebook page...', { pageId, postData });
    
    try {
      const url = `${this.facebookGraphURL}/${pageId}/feed`;
      
      const requestBody = {
        message: postData.message,
        access_token: pageAccessToken,
        published: postData.published !== undefined ? postData.published : true,
      };

      // Add optional fields
      if (postData.link) {
        requestBody.link = postData.link;
      }
      
      if (postData.scheduled_publish_time) {
        requestBody.scheduled_publish_time = postData.scheduled_publish_time;
        requestBody.published = false; // Must be false for scheduled posts
      }

      if (postData.targeting) {
        requestBody.targeting = postData.targeting;
      }

      // Use URLSearchParams for form-encoded data (Facebook Graph API preference)
      const formData = new URLSearchParams();
      Object.entries(requestBody).forEach(([key, value]) => {
        if (typeof value === 'object') {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, String(value));
        }
      });

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData,
      });

      const result = await response.json();
      console.log('📝 Facebook post response:', result);

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to post to Facebook');
      }

      return result;
    } catch (error) {
      console.error('❌ Facebook posting failed:', error);
      throw error;
    }
  }

  /**
   * Post photo to Facebook page
   * @param {string} pageId - Facebook page ID
   * @param {string} pageAccessToken - Page access token
   * @param {object} photoData - Photo data
   * @param {string} photoData.url - Photo URL (must be publicly accessible)
   * @param {string} [photoData.caption] - Photo caption
   * @param {boolean} [photoData.published=true] - Whether to publish immediately
   * @param {string} [photoData.scheduled_publish_time] - Schedule publish time
   */
  async postPhotoToPage(pageId, pageAccessToken, photoData) {
    console.log('📸 Posting photo to Facebook page...', { pageId, photoData });
    
    try {
      const url = `${this.facebookGraphURL}/${pageId}/photos`;
      
      const formData = new URLSearchParams();
      formData.append('url', photoData.url);
      formData.append('access_token', pageAccessToken);
      formData.append('published', String(photoData.published !== undefined ? photoData.published : true));

      // Add optional fields
      if (photoData.caption) {
        formData.append('caption', photoData.caption);
      }
      
      if (photoData.scheduled_publish_time) {
        formData.append('scheduled_publish_time', photoData.scheduled_publish_time);
        formData.append('published', 'false'); // Must be false for scheduled posts
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData,
      });

      const result = await response.json();
      console.log('📸 Facebook photo post response:', result);

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to post photo to Facebook');
      }

      return result;
    } catch (error) {
      console.error('❌ Facebook photo posting failed:', error);
      throw error;
    }
  }

    /**
   * Upload file using backend proxy (to avoid CORS issues)
   * @param {File} file - File object to upload
   * @param {string} userAccessToken - User access token
   * @param {string} appId - Facebook App ID
   */
  async uploadFileToFacebook(file, userAccessToken, appId) {
    console.log('📤 Starting Facebook file upload via backend...', { 
      fileName: file.name, 
      fileSize: file.size, 
      fileType: file.type 
    });
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('userAccessToken', userAccessToken);
      formData.append('appId', appId);

      const response = await fetch(`${this.backendURL}/facebook/upload-file`, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      console.log('📤 Backend upload response:', result);

      if (!response.ok) {
        throw new Error(result.message || 'Failed to upload file');
      }

      return result.handle; // Return file handle
      
    } catch (error) {
      console.error('❌ Facebook file upload failed:', error);
      throw error;
    }
  }

  /**
   * Upload photo file to Facebook and post it via backend
   * @param {string} pageId - Facebook page ID
   * @param {string} pageAccessToken - Page access token
   * @param {string} userAccessToken - User access token
   * @param {string} appId - Facebook App ID
   * @param {File} file - Photo file object
   * @param {object} [options] - Additional options
   */
  async uploadAndPostPhoto(pageId, pageAccessToken, userAccessToken, appId, file, options = {}) {
    console.log('📸 Uploading and posting photo via backend...', { pageId, fileName: file.name });
    
    try {
      // Step 1: Upload file to get handle
      const fileHandle = await this.uploadFileToFacebook(file, userAccessToken, appId);
      
      // Step 2: Post photo using file handle via backend
      const response = await fetch(`${this.backendURL}/facebook/post-photo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pageId,
          pageAccessToken,
          fileHandle,
          caption: options.caption,
          scheduled_publish_time: options.scheduled_publish_time,
          published: options.published !== undefined ? options.published : true
        }),
      });

      const result = await response.json();
      console.log('� Photo post response:', result);

      if (!response.ok) {
        throw new Error(result.message || 'Failed to post photo');
      }

      return result;
    } catch (error) {
      console.error('❌ Photo upload and post failed:', error);
      throw error;
    }
  }

  /**
   * Upload video file to Facebook and post it via backend (using direct upload)
   * @param {string} pageId - Facebook page ID
   * @param {string} pageAccessToken - Page access token
   * @param {string} userAccessToken - User access token
   * @param {string} appId - Facebook App ID
   * @param {File} file - Video file object
   * @param {object} [options] - Additional options
   */
  async uploadAndPostVideo(pageId, pageAccessToken, userAccessToken, appId, file, options = {}) {
    console.log('🎥 Uploading and posting video via backend (direct)...', { pageId, fileName: file.name });
    
    try {
      // For videos, use direct upload instead of file handle approach
      const formData = new FormData();
      formData.append('file', file);
      formData.append('pageId', pageId);
      formData.append('pageAccessToken', pageAccessToken);
      
      if (options.title) {
        formData.append('title', options.title);
      }
      
      if (options.description) {
        formData.append('description', options.description);
      }

      const response = await fetch(`${this.backendURL}/facebook/post-video-direct`, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      console.log('🎥 Video post response:', result);

      if (!response.ok) {
        throw new Error(result.message || 'Failed to post video');
      }

      return result;
    } catch (error) {
      console.error('❌ Video upload and post failed:', error);
      throw error;
    }
  }

  /**
   * Step 1: Start an upload session
   */
  async startUploadSession(file, userAccessToken, appId) {
    console.log('📤 Starting upload session...');
    
    try {
      const url = `${this.facebookGraphURL}/${appId}/uploads`;
      const params = new URLSearchParams({
        file_name: file.name,
        file_length: file.size.toString(),
        file_type: file.type,
        access_token: userAccessToken
      });

      const response = await fetch(`${url}?${params}`, {
        method: 'POST',
      });

      const result = await response.json();
      console.log('📤 Upload session response:', result);

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to start upload session');
      }

      return result;
    } catch (error) {
      console.error('❌ Failed to start upload session:', error);
      throw error;
    }
  }

  /**
   * Step 2: Upload file content
   */
  async uploadFileContent(file, userAccessToken, uploadSessionId) {
    console.log('📤 Uploading file content...');
    
    try {
      const url = `${this.facebookGraphURL}/${uploadSessionId}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `OAuth ${userAccessToken}`,
          'file_offset': '0',
        },
        body: file
      });

      const result = await response.json();
      console.log('📤 File upload response:', result);

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to upload file content');
      }

      return result;
    } catch (error) {
      console.error('❌ Failed to upload file content:', error);
      throw error;
    }
  }

  /**
   * Upload photo file to Facebook and post it
   * @param {string} pageId - Facebook page ID
   * @param {string} pageAccessToken - Page access token
   * @param {string} userAccessToken - User access token
   * @param {string} appId - Facebook App ID
   * @param {File} file - Photo file object
   * @param {object} [options] - Additional options
   */
  async uploadAndPostPhoto(pageId, pageAccessToken, userAccessToken, appId, file, options = {}) {
    console.log('� Uploading and posting photo...', { pageId, fileName: file.name });
    
    try {
      // Upload file to get handle
      const fileHandle = await this.uploadFileToFacebook(file, userAccessToken, appId);
      
      // Post photo using file handle
      const url = `${this.facebookGraphURL}/${pageId}/photos`;
      
      const formData = new URLSearchParams();
      formData.append('fbuploader_photo_file_chunk', fileHandle);
      formData.append('access_token', pageAccessToken);
      formData.append('published', String(options.published !== undefined ? options.published : true));

      // Add optional fields
      if (options.caption) {
        formData.append('caption', options.caption);
      }
      
      if (options.scheduled_publish_time) {
        formData.append('scheduled_publish_time', options.scheduled_publish_time);
        formData.append('published', 'false');
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData,
      });

      const result = await response.json();
      console.log('� Photo post response:', result);

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to post photo');
      }

      return result;
    } catch (error) {
      console.error('❌ Photo upload and post failed:', error);
      throw error;
    }
  }

  /**
   * Upload video file to Facebook and post it
   * @param {string} pageId - Facebook page ID
   * @param {string} pageAccessToken - Page access token
   * @param {string} userAccessToken - User access token
   * @param {string} appId - Facebook App ID
   * @param {File} file - Video file object
   * @param {object} [options] - Additional options
   */
  async uploadAndPostVideo(pageId, pageAccessToken, userAccessToken, appId, file, options = {}) {
    console.log('🎥 Uploading and posting video...', { pageId, fileName: file.name });
    
    try {
      // Upload file to get handle
      const fileHandle = await this.uploadFileToFacebook(file, userAccessToken, appId);
      
      // Clean the file handle - remove any newlines and take only the first handle if multiple
      const cleanHandle = fileHandle.split('\n')[0].trim();
      console.log('🎥 Using cleaned file handle:', cleanHandle);
      
      // Validate handle format
      if (!cleanHandle || cleanHandle.length < 10) {
        throw new Error('Invalid file handle received from upload');
      }
      
      // Post video using file handle
      const url = `https://graph-video.facebook.com/${this.facebookGraphURL.split('/').pop()}/${pageId}/videos`;
      
      const formData = new URLSearchParams();
      formData.append('fbuploader_video_file_chunk', cleanHandle);
      formData.append('access_token', pageAccessToken);
      formData.append('published', 'true'); // Explicitly set published status

      // Add optional fields
      if (options.title) {
        formData.append('title', options.title);
      }
      
      if (options.description) {
        formData.append('description', options.description);
      }
      
      // Add scheduling if provided
      if (options.scheduled_publish_time) {
        formData.append('published', 'false');
        formData.append('scheduled_publish_time', options.scheduled_publish_time);
      }

      console.log('🎥 Video post request:', { 
        url, 
        pageId, 
        handleLength: cleanHandle.length,
        hasTitle: !!options.title,
        hasDescription: !!options.description,
        isScheduled: !!options.scheduled_publish_time
      });

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData,
      });

      const result = await response.json();
      console.log('🎥 Video post response:', result);

      if (!response.ok) {
        const errorMessage = result.error?.message || 'Failed to post video';
        console.error('🎥 Video post error details:', {
          error: result.error,
          status: response.status,
          statusText: response.statusText,
          url,
          handle: cleanHandle.substring(0, 100) + '...' // Log first 100 chars of handle
        });
        throw new Error(errorMessage);
      }

      return result;
    } catch (error) {
      console.error('❌ Video upload and post failed:', error);
      throw error;
    }
  }

  /**
   * Get posts from a Facebook page
   * @param {string} pageId - Facebook page ID
   * @param {string} pageAccessToken - Page access token
   * @param {number} [limit=10] - Number of posts to retrieve
   */
  async getPagePosts(pageId, pageAccessToken, limit = 10) {
    console.log('📄 Fetching page posts...', { pageId, limit });
    
    try {
      const url = `${this.facebookGraphURL}/${pageId}/feed?limit=${limit}&access_token=${pageAccessToken}`;
      
      const response = await fetch(url, {
        method: 'GET',
      });

      const result = await response.json();
      console.log('📄 Facebook page posts response:', result);

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to fetch page posts');
      }

      return result;
    } catch (error) {
      console.error('❌ Facebook page posts fetch failed:', error);
      throw error;
    }
  }

  /**
   * Update a Facebook post
   * @param {string} postId - Facebook post ID
   * @param {string} pageAccessToken - Page access token
   * @param {object} updateData - Update data
   * @param {string} updateData.message - New message text
   */
  async updatePost(postId, pageAccessToken, updateData) {
    console.log('✏️ Updating Facebook post...', { postId, updateData });
    
    try {
      const url = `${this.facebookGraphURL}/${postId}`;
      
      const requestBody = {
        message: updateData.message,
        access_token: pageAccessToken,
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();
      console.log('✏️ Facebook post update response:', result);

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to update Facebook post');
      }

      return result;
    } catch (error) {
      console.error('❌ Facebook post update failed:', error);
      throw error;
    }
  }

  /**
   * Delete a Facebook post
   * @param {string} postId - Facebook post ID
   * @param {string} pageAccessToken - Page access token
   */
  async deletePost(postId, pageAccessToken) {
    console.log('🗑️ Deleting Facebook post...', { postId });
    
    try {
      const url = `${this.facebookGraphURL}/${postId}?access_token=${pageAccessToken}`;
      
      const response = await fetch(url, {
        method: 'DELETE',
      });

      const result = await response.json();
      console.log('🗑️ Facebook post delete response:', result);

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to delete Facebook post');
      }

      return result;
    } catch (error) {
      console.error('❌ Facebook post delete failed:', error);
      throw error;
    }
  }

  /**
   * Validate Facebook permissions for posting
   * This method should be called to ensure the user has the required permissions
   * @param {string} userAccessToken - User access token
   */
  async validatePermissions(userAccessToken) {
    console.log('🔒 Validating Facebook permissions...');
    
    try {
      const url = `${this.facebookGraphURL}/me/permissions?access_token=${userAccessToken}`;
      
      const response = await fetch(url, {
        method: 'GET',
      });

      const result = await response.json();
      console.log('🔒 Facebook permissions response:', result);

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to validate permissions');
      }

      // Check for required permissions
      const permissions = result.data || [];
      const requiredPermissions = [
        'pages_show_list',
        'pages_manage_posts',
        'pages_read_engagement'
      ];

      const grantedPermissions = permissions
        .filter(p => p.status === 'granted')
        .map(p => p.permission);

      const missingPermissions = requiredPermissions.filter(
        perm => !grantedPermissions.includes(perm)
      );

      return {
        hasRequiredPermissions: missingPermissions.length === 0,
        grantedPermissions,
        missingPermissions,
      };
    } catch (error) {
      console.error('❌ Facebook permissions validation failed:', error);
      throw error;
    }
  }

  /**
   * Format scheduling time for Facebook API
   * @param {Date} date - Date object for scheduling
   * @returns {string} - Formatted time string
   */
  formatScheduleTime(date) {
    // Facebook accepts Unix timestamp in seconds
    return Math.floor(date.getTime() / 1000).toString();
  }

  /**
   * Create targeting object for geo-location
   * @param {object} targeting - Targeting options
   * @param {string[]} [targeting.countries] - Array of country codes (e.g., ['US', 'CA'])
   * @param {object[]} [targeting.cities] - Array of city objects with key and name
   * @returns {object} - Formatted targeting object
   */
  createGeoTargeting(targeting) {
    const geoTargeting = {
      geo_locations: {}
    };

    if (targeting.countries && targeting.countries.length > 0) {
      geoTargeting.geo_locations.countries = targeting.countries;
    }

    if (targeting.cities && targeting.cities.length > 0) {
      geoTargeting.geo_locations.cities = targeting.cities;
    }

    return geoTargeting;
  }
}

export default new FacebookPostingService();
