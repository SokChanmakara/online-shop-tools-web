import FacebookAuthService from "./FacebookAuthService";

class FacebookPostingService{
  constructor(){
    this.appId = process.env.FACEBOOK_APP_ID;
    this.appSecret = process.env.FACEBOOK_APP_SECRET;
  }
  
  async getPages(accessToken) {
    try {
          const runtimeConfig = useRuntimeConfig();
          const facebookAPIURL =runtimeConfig.public.facebookRedirectUri
      if (!accessToken) {
        throw new Error('Access token is required');
      }

      console.log('Making request to Facebook Graph API for pages...');
      const response = await fetch(`${facebookAPIURL}/me/accounts?access_token=${accessToken}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Facebook API error:', errorData);
        throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('Facebook Pages API response:', data);
      
      // Return the pages array, or empty array if no data
      return data.data || [];
      
    } catch (error) {
      console.error('Error in getPages:', error);
      throw error;
    }
  }
  async postToPages_Messages(pageAccessToken, pageId, message) {
    try {
      if (!pageAccessToken || !pageId || !message) {
        throw new Error('Page access token, page ID, and message are required');
      }
      console.log(`Posting to Facebook Page ID ${pageId}...`);
      const response = await fetch(`https://graph.facebook.com/${pageId}/feed?access_token=${pageAccessToken}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message,
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Facebook API error:', errorData);
        throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      const data = await response.json();
      console.log('Post successful:', data);
      return data;
    } catch (error) {
      console.error('Error in postToPage:', error);
      throw error;
    }
  }
  async postToPages_Images(pageAccessToken, pageId, message, imageFile) {
    try {
      if (!pageAccessToken || !pageId || !imageFile) {
        throw new Error('Page access token, page ID, and image file are required');
      }
      
      console.log(`Posting image to Facebook Page ID ${pageId}...`);
      
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('source', imageFile);
      formData.append('caption', message);
      formData.append('access_token', pageAccessToken);
      
      const response = await fetch(`https://graph.facebook.com/${pageId}/photos`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Facebook API error:', errorData);
        throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('Image post successful:', data);
      return data;
    } catch (error) {
      console.error('Error in postToPages_Images:', error);
      throw error;
    }
  }
  async postToPages_Videos(pageAccessToken, pageId, message, videoFile) {
    try {
      if (!pageAccessToken || !pageId || !videoFile) {
        throw new Error('Page access token, page ID, and video file are required');
      }
      
      console.log(`Posting video to Facebook Page ID ${pageId}...`);
      
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('source', videoFile);
      formData.append('description', message);
      formData.append('access_token', pageAccessToken);
      
      const response = await fetch(`https://graph.facebook.com/${pageId}/videos`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Facebook API error:', errorData);
        throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('Video post successful:', data);
      return data;
    } catch (error) {
      console.error('Error in postToPages_Videos:', error);
      throw error;
    }
  }
  async posts_image_text_video(pageAccessToken, pageId, message, mediaFiles, mediaType) {
    try {
      if (mediaType === 'gallery' && Array.isArray(mediaFiles)) {
        // For gallery posts with multiple media items
        const attachedMedia = [];
        
        // First, upload each media item and get media IDs
        for (const mediaFile of mediaFiles) {
          let uploadResponse;
          
          if (mediaFile.type.startsWith('image/')) {
            // Upload image
            const formData = new FormData();
            formData.append('source', mediaFile);
            formData.append('published', 'false'); // Don't publish immediately
            formData.append('access_token', pageAccessToken);
            
            uploadResponse = await fetch(`https://graph.facebook.com/${pageId}/photos`, {
              method: 'POST',
              body: formData
            });
          } else if (mediaFile.type.startsWith('video/')) {
            // Upload video
            const formData = new FormData();
            formData.append('source', mediaFile);
            formData.append('published', 'false'); // Don't publish immediately
            formData.append('access_token', pageAccessToken);
            
            uploadResponse = await fetch(`https://graph-video.facebook.com/v23.0/${pageId}/videos`, {
              method: 'POST',
              body: formData
            });
          }
          
          if (!uploadResponse.ok) {
            const errorData = await uploadResponse.json();
            throw new Error(errorData.error?.message || `Failed to upload media: ${uploadResponse.statusText}`);
          }
          
          const uploadData = await uploadResponse.json();
          attachedMedia.push({ media_fbid: uploadData.id });
        }
        
        // Create the gallery post with attached media
        const response = await fetch(`https://graph.facebook.com/${pageId}/feed`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: message,
            attached_media: attachedMedia,
            access_token: pageAccessToken
          })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('Gallery post successful:', data);
        return data;
      } else if (mediaType === 'image') {
        return await this.postToPages_Images(pageAccessToken, pageId, message, mediaFiles);
      } else if (mediaType === 'video') {
        return await this.postToPages_Videos(pageAccessToken, pageId, message, mediaFiles);
      } else {
        return await this.postToPages_Messages(pageAccessToken, pageId, message);
      }
    } catch (error) {
      console.error('Error in posts_image_text_video:', error);
      throw error;
    }
  }
}
export default new FacebookPostingService();