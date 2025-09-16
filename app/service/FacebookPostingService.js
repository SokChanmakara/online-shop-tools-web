class FacebookPostingService{
  constructor(){
    this.appId = process.env.FACEBOOK_APP_ID;
    this.appSecret = process.env.FACEBOOK_APP_SECRET;
  }
  
  async getPages(accessToken) {
    try {
      if (!accessToken) {
        throw new Error('Access token is required');
      }

      console.log('Making request to Facebook Graph API for pages...');
      const response = await fetch(`https://graph.facebook.com/v12.0/me/accounts?access_token=${accessToken}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Facebook API error:', errorData);
        throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('Facebook API response:', data);
      
      // Return the pages array, or empty array if no data
      return data.data || [];
      
    } catch (error) {
      console.error('Error in getPages:', error);
      throw error;
    }
  }
}
export default new FacebookPostingService();