// useAuth.js - Simplified Facebook Authentication Composable
import { ref, computed, readonly } from 'vue'
import FacebookAuthService from '~/service/FacebookAuthService'

const user = ref(null)
const isLoading = ref(false)

export const useAuth = () => {
  const isLoggedIn = computed(() => !!user.value)

  const initializeAuth = async () => {
    if (typeof window === 'undefined') return // Skip on server-side
    
    try {
      isLoading.value = true
      console.log('Initializing authentication state...')
      
      const authenticated = await FacebookAuthService.isAuthenticated()
      
      if (authenticated) {
        console.log(' User is authenticated, fetching user data...')
        const userData = await FacebookAuthService.getMe()
        user.value = userData
        console.log(' User data loaded:', userData.name)
        
        // Debug: Log complete user information
        console.log(' USEAUTH - Complete User Debug Info:')
        console.log('  - Facebook Token Available:', !!FacebookAuthService.getToken())
        // console.log('  - Full User Object:', JSON.stringify(userData, null, 2))
      } else {
        console.log(' User is not authenticated')
        user.value = null
      }
    } catch (error) {
      console.error('Auth initialization failed:', error)
      user.value = null
      if(error.message === 'NETWORK_ERROR'){
        console.warn('Backend appears to be down');
      }
    } finally {
      isLoading.value = false
    }
  }

  const login = async () => {
    try {
      isLoading.value = true
      
      // For login page, we need to redirect to Facebook OAuth
      if (typeof window === 'undefined') {
        throw new Error('Window object not available')
      }

      // Get Facebook App ID from runtime config
      const config = useRuntimeConfig()
      const appId = config.public.facebookAppId
      
      if (!appId) {
        throw new Error('Facebook App ID not configured')
      }

      // Use current page as redirect URI
      const redirectUri = window.location.origin + window.location.pathname
      const encodedRedirectUri = encodeURIComponent(redirectUri)
      const scope = encodeURIComponent('email,public_profile,pages_show_list,pages_read_engagement')
      const facebookLoginUrl = `https://www.facebook.com/v23.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodedRedirectUri}&scope=${scope}&response_type=code&state=redirect_login`

      console.log(' Redirect URI:', redirectUri)
      
      // Store redirect info for later use
      try {
        sessionStorage.setItem('login_in_progress', '1')
        sessionStorage.setItem('login_redirect_uri', redirectUri)
      } catch {}
      
      // Redirect to Facebook
      window.location.href = facebookLoginUrl
      
    } catch (error) {
      console.error('Login initiation failed:', error)
      isLoading.value = false
      throw error
    }
  }

  const loginWithAuthCode = async (code, redirectUri) => {
    try {
      isLoading.value = true
      const result = await FacebookAuthService.loginWithAuthCode(code, redirectUri)
      
      // Use user data from login response instead of making another API call
      if (result && result.user) {
        user.value = result.user
      }
      
      return result
    } catch (error) {
      console.error('Auth code login failed:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const logout = async () => {
    try {
      await FacebookAuthService.logout()
      user.value = null
    } catch (error) {
      console.error('Logout failed:', error)
      // Still clear user state even if logout fails
      user.value = null
    }
  }

  const refreshUser = async () => {
    try {
      if (isLoggedIn.value) {
        const userData = await FacebookAuthService.getMe()
        user.value = userData
      }
    } catch (error) {
      console.error('Failed to refresh user data:', error)
      // If refresh fails, user might be logged out
      user.value = null
    }
  }

  return {
    user: readonly(user),
    isLoggedIn,
    isLoading: readonly(isLoading),
    initializeAuth,
    login,
    loginWithAuthCode,
    logout,
    refreshUser
  }
}
