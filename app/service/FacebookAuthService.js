// FacebookAuthService.js - Optimized & Secure

class FacebookAuthService {
  constructor() {
    this.baseURL = 'http://localhost:3000/auth';
    this.tokenKey = 'fb_token';
    this.cookieName = 'fb_token';
  }

  /**
   * Login with authorization code (backend handles token exchange)
   */
  async loginWithAuthCode(code, redirectUri) {
    try {
      console.log('FacebookAuthService.loginWithAuthCode called');
      console.log('Auth code length:', code ? code.length : 'MISSING');
      console.log(' Redirect URI:', redirectUri);
      
      if (!code || !redirectUri) {
        throw new Error('Authorization code and redirect URI are required');
      }

      const requestBody = { code, redirectUri };
      console.log('📤 Sending request to backend:', { 
        code: code.substring(0, 20) + '...', 
        redirectUri 
      });

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      const response = await fetch(`${this.baseURL}/facebook/auth-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      console.log('✅ Fetch completed successfully, response status:', response.status);

      const data = await response.json();
      console.log('Backend response status:', response.status);
      console.log('Backend response data:', data);
      
      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      // Extract Facebook token from response
      const facebookToken = this.extractFacebookToken(data);
      
      if (facebookToken) {
        this.storeToken(facebookToken);
        console.log(' Facebook token stored securely');
      } else {
        throw new Error('No Facebook token received from backend');
      }

      // Validate response data - check for user object structure
      if (!data || !data.user || !data.user.name) {
        console.error('Invalid response structure:', data);
        throw new Error('Invalid profile data received');
      }

      return data;
    } catch (error) {
      console.error('🚨 Authentication failed:', error);
      
      // Provide more specific error information
      if (error.name === 'AbortError') {
        console.error('⏱️ Request timeout after 30 seconds');
        throw new Error('Request timed out. Please try again.');
      }
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        console.error('🌐 Network Error Details:');
        console.error('- This appears to be a network connectivity issue');
        console.error('- Backend URL:', `${this.baseURL}/facebook/auth-code`);
        console.error('- Check if backend server is running on port 3000');
        console.error('- Check for CORS configuration');
        throw new Error('Network connection failed. Please check if the backend server is running.');
      }
      
      throw error;
    }
  }

  /**
   * Extract Facebook token from backend response
   */
  extractFacebookToken(data) {
    // Check multiple possible locations for Facebook token
    const locations = [
      data.facebookToken,           // Direct facebookToken field
      data.user?.accessToken,      // User object accessToken
      data.user?.facebookToken,    // User object facebookToken field
    ];

    return locations.find(token => token?.startsWith?.('EAA')) || null;
  }

  /**
   * Securely store Facebook token
   */
  storeToken(token) {
    // Skip during SSR
    if (typeof window === 'undefined') return;
    
    try {
      // Basic encoding for client-side storage
      const encodedToken = btoa(token);
      
      // Store in localStorage with encoded value
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.tokenKey, encodedToken);
      }
      
      // Store in cookie for SSR (only works on client-side)
      if (typeof document !== 'undefined') {
        const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
        const cookieValue = `${this.cookieName}=${encodedToken}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=strict${isSecure ? '; Secure' : ''}`;
        document.cookie = cookieValue;
      }
      
    } catch (error) {
      console.error('Failed to store token:', error);
    }
  }

  /**
   * Get stored Facebook token
   */
  getToken() {
    // Skip during SSR
    if (typeof window === 'undefined') return null;
    
    try {
      // Try cookie first (more secure)
      let encodedToken = null;
      
      if (typeof document !== 'undefined') {
        const cookieMatch = document.cookie.match(new RegExp('(^| )' + this.cookieName + '=([^;]+)'));
        if (cookieMatch) {
          encodedToken = cookieMatch[2];
        }
      }
      
      // Fallback to localStorage
      if (!encodedToken && typeof localStorage !== 'undefined') {
        encodedToken = localStorage.getItem(this.tokenKey);
      }
      
      // Decode token
      return encodedToken ? atob(encodedToken) : null;
    } catch (error) {
      console.error('Failed to get token:', error);
      return null;
    }
  }

  /**
   * Remove stored token
   */
  removeToken() {
    // Skip during SSR
    if (typeof window === 'undefined') return;
    
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(this.tokenKey);
      }
      
      // Clear cookie
      if (typeof document !== 'undefined') {
        document.cookie = `${this.cookieName}=; path=/; max-age=0`;
      }
    } catch (error) {
      console.error('Failed to remove token:', error);
    }
  }

  async getMe() {
    const token = this.getToken();
    if (!token) {
      throw new Error('No Facebook token found');
    }

    try {
      const response = await fetch(`${this.baseURL}/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      
  
      console.log(' User Data from Backend:', JSON.stringify(data, null, 2))
      console.log('  - Name:', data.name)
      console.log('  - Email:', data.email) 
      console.log('  - ID:', data.id)
      console.log('  - Picture:', data.picture)
      console.log('  - Provider:', data.provider)
      
      if (!response.ok) {
        // If token is invalid, remove it
        if (response.status === 401) {
          this.removeToken();
          throw new Error('UNAUTHORIZED');
        }
        else if(response.status >= 500){
          throw new Error('BACKEND_ERROR');
        }
        throw new Error(data.message || 'Failed to fetch user data');
      }
      
      return data;
    } catch (error) {
      if(error.name === 'TypeError' && error.message.includes('fetch')){
        throw new Error('NETWORK_ERROR')
        // console.error('Failed to get user data:', error);
      }
      
      // Handle specific cases for better user experience
      if (error.message && error.message.includes('User not found in our database')) {
        console.error('Database user lookup failed - possible first login timing issue');
        throw new Error('FIRST_LOGIN_TIMING_ERROR');
      }
      
      throw error;
    }
  }

  /**
   * Check if user is authenticated
   */
  async isAuthenticated() {
    const token = this.getToken();
    if (!token) return false;

    try {
      await this.getMe();
      return true;
    } catch (error) {
      if(error.message?.includes('fetch') ||
         error.message?.includes('NetworkError')||
         error.message?.includes('Failed to fetch')){
          console.ware('Backend connectivity issue detected');
         }
      return false;
    }
  }

  /**
   * Complete logout
   */
  async logout() {
    try {
      this.removeToken();
      console.log('Logged out successfully');
      return { message: 'Logged out successfully' };
    } catch (error) {
      console.error('Logout failed:', error);
      this.removeToken();
      throw error;
    }
  }
}

export default new FacebookAuthService();