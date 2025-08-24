// @ts-nocheck
// Facebook SDK initialization following Facebook's documentation
export default defineNuxtPlugin(() => {
  if (typeof window === 'undefined') return

  // Get config from runtime config
  const config = useRuntimeConfig()
  const facebookAppId = config?.public?.facebookAppId 

  console.log('Loading Facebook SDK with App ID:', facebookAppId)

  // Facebook SDK initialization 
  window.fbAsyncInit = function() {
    window.FB.init({
      appId: facebookAppId,
      cookie: true,
      xfbml: true,
      version: 'v23.0'  
    });
      
    window.FB.AppEvents.logPageView();
    console.log('Facebook SDK initialized successfully!')
    
    // Check login status immediately after SDK loads
    window.FB.getLoginStatus(function(response) {
      console.log('Initial login status:', response);
    });
  };

  // Facebook SDK async loading 
  (function(d, s, id){
     var js, fjs = d.getElementsByTagName(s)[0];
     if (d.getElementById(id)) {return;}
     js = d.createElement(s); js.id = id;
     js.src = "https://connect.facebook.net/en_US/sdk.js";
     fjs.parentNode.insertBefore(js, fjs);
   }(document, 'script', 'facebook-jssdk'));
})
