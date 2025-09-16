<<<<<<< HEAD
// plugins/facebook-sdk.client.ts

// Extend the Window interface to include Facebook SDK
declare global {
  interface Window {
    FB: any
    fbAsyncInit: () => void
  }
}

export default defineNuxtPlugin(() => {
  // Only run on client side
  if (process.server) return

  // Facebook App Configuration
  const config = useRuntimeConfig()
  const facebookAppId = config.public.facebookAppId || '1234567890' // Replace with your actual Facebook App ID
  
  // Initialize Facebook SDK
  return new Promise<void>((resolve) => {
    // Load Facebook SDK script
    const script = document.createElement('script')
    script.async = true
    script.defer = true
    script.crossOrigin = 'anonymous'
    script.src = 'https://connect.facebook.net/en_US/sdk.js'
    
    script.onload = () => {
      // Initialize Facebook SDK when script loads
      window.fbAsyncInit = function() {
        window.FB.init({
          appId: facebookAppId,
          cookie: true,
          xfbml: true,
          version: 'v23.0'
        })
        
        console.log('✅ Facebook SDK initialized')
        resolve()
      }
      
      // If FB is already loaded, initialize immediately
      if (window.FB) {
        window.fbAsyncInit()
      }
    }
    
    script.onerror = () => {
      console.error('❌ Failed to load Facebook SDK')
      resolve()
    }
    
    document.head.appendChild(script)
  })
})
=======
// @ts-nocheck
// Facebook SDK initialization following Facebook's documentation
// export default defineNuxtPlugin(() => {
//   if (typeof window === 'undefined') return

//   const config = useRuntimeConfig()
//   const facebookAppId = config?.public?.facebookAppId 

//   console.log('Loading Facebook SDK with App ID:', facebookAppId)

//   window.fbAsyncInit = function() {
//     window.FB.init({
//       appId: facebookAppId,
//       cookie: true,
//       xfbml: true,
//       version: 'v23.0'  
//     });
      
//     window.FB.AppEvents.logPageView();
//     console.log('Facebook SDK initialized successfully!')
    
//     window.FB.getLoginStatus(function(response) {
//       console.log('Initial login status:', response);
//     });
//   };

//   (function(d, s, id){
//      var js, fjs = d.getElementsByTagName(s)[0];
//      if (d.getElementById(id)) {return;}
//      js = d.createElement(s); js.id = id;
//      js.src = "https://connect.facebook.net/en_US/sdk.js";
//      fjs.parentNode.insertBefore(js, fjs);
//    }(document, 'script', 'facebook-jssdk'));
// })
>>>>>>> frontDocker1
