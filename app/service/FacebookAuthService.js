// FacebookAuthService.js
class FacebookAuthService {
  constructor() {
    this.baseURL = 'http://localhost:3000/auth'; // Your backend URL (HTTP for development)
  }

  /**
   * Login with authorization code (backend handles token exchange)
   */
  async loginWithAuthCode(code, redirectUri) {
    console.log('� Sending authorization code to backend...');
    console.log('📝 Code:', code);
    console.log('📝 Redirect URI:', redirectUri);
    
    try {
      const response = await fetch(`${this.baseURL}/facebook/auth-code`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          redirectUri: redirectUri,
        }),
      });

      const data = await response.json();
      console.log('� Backend auth code response:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Backend authentication failed');
      }

      return data;
    } catch (error) {
      console.error('❌ Backend authentication failed:', error);
      throw error;
    }
  }

    /**
   * Get basic user profile data (name and email only)
   */
  async getUserProfile(facebookToken) {
    console.log('📊 Fetching basic user profile data...');
    
    try {
      // Validate token format first
      if (!facebookToken) {
        throw new Error('Facebook token is required');
      }

      // Check if token looks like a valid Facebook token
      if (!facebookToken.startsWith('EAA') && !facebookToken.startsWith('EAB')) {
        throw new Error('Invalid Facebook token format');
      }

      const response = await fetch(`${this.baseURL}/profile/facebook`, {
        method: 'GET',
        headers: {
          'fb-token': facebookToken,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      console.log('📊 User profile response:', data);

      if (!response.ok) {
        // Handle specific error cases
        if (response.status === 401) {
          throw new Error('Authentication failed. Please login again.');
        } else if (response.status === 404) {
          throw new Error('User profile not found. Please complete registration.');
        } else if (response.status >= 500) {
          throw new Error('Server error. Please try again later.');
        }
        throw new Error(data.message || 'Failed to fetch user profile');
      }

      // Validate response data
      if (!data || !data.name) {
        throw new Error('Invalid profile data received');
      }

      return data;
    } catch (error) {
      console.error('❌ User profile fetch failed:', error);
      
      // Re-throw with more user-friendly messages
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Network error. Please check your connection.');
      }
      
      throw error;
    }
  }

  /**
   * Verify JWT token with backend
   */

  /**
   * Get Facebook access token for the authenticated user
   */
  async getFacebookAccessToken(jwtToken) {
    console.log('🔑 Fetching Facebook access token...');
    
    try {
      const response = await fetch(`${this.baseURL}/profile/facebook/access-token`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${jwtToken}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      console.log('🔑 Facebook access token response:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch Facebook access token');
      }

      return data.accessToken;
    } catch (error) {
      console.error('❌ Facebook access token fetch failed:', error);
      throw error;
    }
  }

  /**
   * Get user's Facebook pages
   */
  async getUserPages(token) {
    console.log('📄 Fetching user pages...');
    
    try {
      const response = await fetch(`${this.baseURL}/profile/facebook/pages`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      console.log('📄 User pages response:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch user pages');
      }

      return data;
    } catch (error) {
      console.error('❌ User pages fetch failed:', error);
      throw error;
    }
  }

  /**
   * Get user's Facebook photos
   */
  async getUserPhotos(token, limit = 10) {
    console.log('📸 Fetching user photos...');
    
    try {
      const response = await fetch(`${this.baseURL}/profile/facebook/photos?limit=${limit}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      console.log('📸 User photos response:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch user photos');
      }

      return data;
    } catch (error) {
      console.error('❌ User photos fetch failed:', error);
      throw error;
    }
  }
  async verifyToken(token) {
    console.log('� Verifying token with backend...');
    
    try {
      const response = await fetch(`${this.baseURL}/verify`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      console.log('📊 Token verification response:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Token verification failed');
      }

      return data;
    } catch (error) {
      console.error('❌ Token verification failed:', error);
      throw error;
    }
  }

  /**
   * Logout from backend
   */
  async logout(token) {
    console.log('� Logging out from backend...');
    
    try {
      const response = await fetch(`${this.baseURL}/logout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      console.log('📊 Logout response:', data);

      return data;
    } catch (error) {
      console.error('❌ Logout failed:', error);
      throw error;
    }
  }
}

export default new FacebookAuthService();