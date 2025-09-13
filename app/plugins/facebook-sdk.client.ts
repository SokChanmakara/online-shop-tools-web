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
