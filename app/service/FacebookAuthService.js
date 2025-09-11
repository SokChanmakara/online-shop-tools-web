// FacebookAuthService.js
import { useCookie } from '#app';

class FacebookAuthService {
  constructor() {
    this.baseURL = 'http://localhost:3000/auth'; // Your backend URL (HTTP for development)
  }

  /**
   * Login with authorization code (backend handles token exchange)
   */
  async loginWithAuthCode(code, redirectUri) {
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
      console.log(' Backend auth code response:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Backend authentication failed');
      }

      console.log(' Received response from backend:', data);
      
      // We need the actual Facebook token (starting with EAA), not a JWT token (starting with eyJ)
      // Look for the token in the response
      let facebookAccessToken = null;
      let jwtToken = null;
      
      // First, get JWT token for authorization purposes
      if (data.accessToken) {
        jwtToken = data.accessToken;
      }
      
      // Now try to find the Facebook token (starts with EAA)
      // Check various places it might be stored
      if (data.user && data.user.accessToken && data.user.accessToken.startsWith('EAA')) {
        facebookAccessToken = data.user.accessToken;
      } else if (data.user && data.user.facebookToken && data.user.facebookToken.startsWith('EAA')) {
        facebookAccessToken = data.user.facebookToken;
      } else if (data.facebookToken && data.facebookToken.startsWith('EAA')) {
        facebookAccessToken = data.facebookToken;
      }
      
      // If we couldn't find the Facebook token, try to get it from the token endpoint
      if (!facebookAccessToken) {
        console.warn(' No Facebook token found in the response, will try to get it from /token/facebook endpoint');
        
        try {
          console.log(' Trying to get Facebook token from /token/facebook endpoint...');
          // Make a separate request to get the Facebook token
          const tokenResponse = await fetch(`${this.baseURL}/token/facebook`, {
            method: 'GET',
            headers: {
              'Authorization': jwtToken ? `Bearer ${jwtToken}` : '',
              'Content-Type': 'application/json'
            }
          });
          
          if (tokenResponse.ok) {
            const tokenData = await tokenResponse.json();
            console.log(' Token endpoint response:', tokenData);
            
            if (tokenData && tokenData.accessToken && tokenData.accessToken.startsWith('EAA')) {
              facebookAccessToken = tokenData.accessToken;
              console.log(' Successfully got Facebook token from endpoint (first 10 chars):', 
                        facebookAccessToken.substring(0, 10) + '...');
            } else {
              console.warn(' Token endpoint returned non-Facebook token:', 
                        tokenData?.accessToken ? tokenData.accessToken.substring(0, 10) + '...' : 'null');
            }
          } else {
            console.error(' Failed to get token from endpoint:', tokenResponse.status, tokenResponse.statusText);
          }
        } catch (tokenError) {
          console.error(' Error getting Facebook token from endpoint:', tokenError);
        }
      }
      
      // Decide which token to store
      // Prefer Facebook token if we have it, otherwise use JWT
      const tokenToStore = facebookAccessToken || jwtToken;
      
      if (tokenToStore) {
        const tokenType = tokenToStore.startsWith('EAA') ? 'Facebook' : 'JWT';
        console.log(` Storing ${tokenType} token (first 10 chars):`, 
                   tokenToStore.substring(0, 10) + '...');
        
        // Store token
        this.storeFacebookToken(tokenToStore);
        
        // Set the cookie for SSR (using the useAuth composable approach)
        const facebookTokenCookie = useCookie('facebook_token');
        if (facebookTokenCookie) facebookTokenCookie.value = tokenToStore;
        
        // If we stored a JWT token, warn that API calls might fail
        if (tokenType === 'JWT') {
          console.warn(' Warning: Storing JWT token instead of Facebook token. API calls might fail.');
          console.warn(' You may need to use the "Get Fresh Token from Backend" button on protected pages.');
        }
      } else {
        console.error(' No token found in response!');
      }

      return data;
    } catch (error) {
      console.error(' Backend authentication failed:', error);
      throw error;
    }
  }

  // JWT token verification removed as we're only using Facebook authentication

  /**
   * Get access token from backend
   */
  async getAccessToken(facebookToken) {
    console.log(' Getting access token from backend...');
    console.log(' Using token (first 10 chars):', facebookToken.substring(0, 10) + '...');
    
    try {
      console.log(' Making request to token endpoint...');
      const response = await fetch(`${this.baseURL}/token`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${facebookToken}`,
          'Content-Type': 'application/json',
        },
      });

      console.log(' Token endpoint response status:', response.status, response.statusText);
      const data = await response.json();

      if (!response.ok) {
        console.error(' Token endpoint error response:', data);
        throw new Error(data.message || 'Failed to fetch access token');
      }

      console.log(' Successfully retrieved token from backend');
      // Compare tokens to see if they match
      if (data.accessToken !== facebookToken) {
        console.log(' Note: Backend returned a different token than what was sent');
      } else {
        console.log(' Note: Backend returned the same token that was sent');
      }
      
      return data.accessToken;
    } catch (error) {
      console.error(' Failed to get access token:', error);
      throw error;
    }
  }

  /**
   * Get user profile using Facebook token
   */
  async getMe(facebookToken) {
    console.log(' Getting user data with Facebook token...');
    console.log(' Token length:', facebookToken ? facebookToken.length : 'No token');
    console.log(' Token prefix:', facebookToken ? facebookToken.substring(0, 10) + '...' : 'No token');
    
    try {
      // Make the request with detailed logging
      console.log(' Making API request to /me endpoint...');
      const response = await fetch(`${this.baseURL}/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${facebookToken}`,
          'Content-Type': 'application/json',
        },
      });

      console.log(' Response status:', response.status, response.statusText);
      
      const data = await response.json();
      
      if (!response.ok) {
        console.error(' Failed API request:', data);
        throw new Error(data.message || 'Failed to fetch user data');
      }
      
      console.log(' User data successfully retrieved:', data);
      return data;
    } catch (error) {
      console.error(' Failed to get user data:', error);
      throw error;
    }
  }

  /**
   * Get user profile using Facebook token (alternative endpoint)
   */
  async getProfileWithFacebookToken(facebookToken) {
    console.log(' Getting user profile with Facebook token...');
    
    try {
      const response = await fetch(`${this.baseURL}/profile/facebook`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${facebookToken}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      console.log(' Profile data response:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch profile data');
      }

      return data;
    } catch (error) {
      console.error(' Failed to get profile data:', error);
      throw error;
    }
  }

  /**
   * Store Facebook token in localStorage
   */
  storeFacebookToken(token) {
    try {
      localStorage.setItem('facebook_token', token);
      console.log(' Facebook token stored successfully');
    } catch (error) {
      console.error(' Failed to store Facebook token:', error);
    }
  }

  /**
   * Get Facebook token from localStorage
   */
  getFacebookToken() {
    try {
      return localStorage.getItem('facebook_token'); // Use the correct key
    } catch (error) {
      console.error(' Failed to get Facebook token:', error);
      return null;
    }
  }

  /**
   * Remove Facebook token from localStorage
   */
  removeFacebookToken() {
    try {
      localStorage.removeItem('facebook_token');
      console.log(' Facebook token removed successfully');
    } catch (error) {
      console.error(' Failed to remove Facebook token:', error);
    }
  }

  /**
   * Get fresh token from backend and update stored token
   */
  async refreshAndStoreToken() {
    const currentToken = this.getFacebookToken();
    if (!currentToken) {
      throw new Error('No Facebook token found in storage');
    }
    
    try {
      console.log(' Refreshing token from backend...');
      console.log(' Current token (first 20 chars):', currentToken.substring(0, 20) + '...');
      
      // Get a fresh token from the backend
      const freshToken = await this.getAccessToken(currentToken);
      
      console.log(' Received fresh token (first 20 chars):', freshToken.substring(0, 20) + '...');
      console.log(' Token changed:', freshToken !== currentToken);
      
      // Only update if we got a different token
      if (freshToken && freshToken !== currentToken) {
        // Store the fresh token
        this.storeFacebookToken(freshToken);
        
        // Update cookie for SSR
        const facebookTokenCookie = useCookie('facebook_token');
        if (facebookTokenCookie) facebookTokenCookie.value = freshToken;
        
        console.log(' Token updated in storage and cookie');
      } else {
        console.log(' Token unchanged, using existing token');
      }
      
      return freshToken;
    } catch (error) {
      console.error(' Failed to refresh token:', error);
      // Don't throw here - we'll just use the current token
      return currentToken;
    }
  }

  /**
   * Get user data using stored Facebook token with automatic token refresh
   */
  async getMeWithStoredToken() {
    try {
      // Always refresh the token first to ensure we're using a valid one
      let token = this.getFacebookToken();
      if (!token) {
        throw new Error('No Facebook token found in storage');
      }
      
      // Always try to get a fresh token first
      try {
        console.log(' Getting fresh token before fetching user data');
        token = await this.refreshAndStoreToken();
        console.log(' Using refreshed token for API call');
      } catch (refreshError) {
        // If refresh fails, continue with current token
        console.warn(' Token refresh failed, using existing token:', refreshError.message);
      }
      
      try {
        // Use the token (either fresh or existing)
        console.log(' Fetching user data with token (first 20 chars):', token.substring(0, 20) + '...');
        return await this.getMe(token);
      } catch (error) {
        console.error(' Failed to get user data:', error);
        throw new Error(`Failed to get user data: ${error.message}`);
      }
    } catch (error) {
      console.error('Failed to get user with stored token:', error);
      throw error;
    }
  }

  /**
   * Check if user is authenticated with Facebook token
   */
  async isAuthenticatedWithFacebookToken() {
    const token = this.getFacebookToken();
    if (!token) {
      return false;
    }

    try {
      await this.getMe(token);
      return true;
    } catch (error) {
      console.log(' Facebook token validation failed:', error.message);
      this.removeFacebookToken(); // Remove invalid token
      return false;
    }
  }

  /**
   * Complete logout (removes Facebook token)
   */
  /**
   * Force set a specific token for testing/debugging
   */
  setDirectFacebookToken(token) {
    if (!token) {
      console.error(' Cannot set empty token');
      return false;
    }
    
    console.log(' Setting direct Facebook token (first 10 chars):', 
               token.substring(0, 10) + '...');
    
    // Store token
    this.storeFacebookToken(token);
    
    // Update cookie for SSR
    const facebookTokenCookie = useCookie('facebook_token');
    if (facebookTokenCookie) facebookTokenCookie.value = token;
    
    return true;
  }

  async completeLogout(fbToken = null) {
    console.log(' Performing complete logout...');
    
    try {
      // We don't need to do backend logout as we're not using JWT
      
      // Remove Facebook token from localStorage
      this.removeFacebookToken();
      
      // Clear Facebook cookie for SSR
      const facebookTokenCookie = useCookie('facebook_token');
      if (facebookTokenCookie) facebookTokenCookie.value = null;
      
      // Just make sure we're only using facebook_token
      console.log(' Logout successful');
      return { message: 'Logged out successfully' };
    } catch (error) {
      console.error(' Logout failed:', error);
      
      // Still remove tokens even if there's an error
      this.removeFacebookToken();
      
      // Clear cookie even on error
      const facebookTokenCookie = useCookie('facebook_token');
      if (facebookTokenCookie) facebookTokenCookie.value = null;
      
      throw error;
    }
  }

  // JWT backend logout removed as we're only using Facebook authentication
}

export default new FacebookAuthService();