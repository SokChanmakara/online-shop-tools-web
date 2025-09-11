import type { ComputedRef } from 'vue'
import FacebookAuthService from '~/service/FacebookAuthService'

type AuthUser = any | null

/**
 * Nuxt composable: useAuth
 * - Single source of truth for auth state and actions
 * - SSR-safe token handling using cookies; client uses localStorage + cookie
 * - Primary focus on Facebook authentication
 */
export const useAuth = () => {
  // Global user state across app (SSR-friendly)
  const user = useState<AuthUser>('auth_user', () => null)

  // Facebook token cookie for SSR
  const facebookTokenCookie = useCookie<string | null>('facebook_token', {
    sameSite: 'lax',
    secure: false, // set true if serving over HTTPS
    path: '/',
  })

  const isLoggedIn: ComputedRef<boolean> = computed(() => {
    if (process.client) {
      return !!localStorage.getItem('facebook_token')
    }
    return !!facebookTokenCookie.value
  })

  // JWT authentication removed

  const isLoggedInWithFacebook: ComputedRef<boolean> = computed(() => {
    if (process.client) return !!localStorage.getItem('facebook_token')
    return !!facebookTokenCookie.value
  })

  const setFacebookToken = (token: string | null) => {
    // Keep cookie in sync for SSR middleware
    facebookTokenCookie.value = token
    if (process.client) {
      if (token) localStorage.setItem('facebook_token', token)
      else localStorage.removeItem('facebook_token')
    }
  }

  const getFacebookToken = (): string | null => {
    if (process.client) {
      return localStorage.getItem('facebook_token')
    }
    return facebookTokenCookie.value
  }

  // Refresh Facebook token from backend
  const refreshFacebookToken = async (): Promise<string | null> => {
    try {
      const token = await FacebookAuthService.refreshAndStoreToken()
      setFacebookToken(token)
      return token
    } catch (error) {
      console.error('Failed to refresh Facebook token:', error)
      setFacebookToken(null)
      return null
    }
  }

  // Load user data using Facebook token
  const loadUserWithFacebookToken = async (): Promise<boolean> => {
    try {
      // This will automatically try to refresh the token if needed
      const userData = await FacebookAuthService.getMeWithStoredToken()
      user.value = userData
      return true
    } catch (error) {
      console.error('Failed to load user with Facebook token:', error)
      // Clear invalid token
      setFacebookToken(null)
      return false
    }
  }

  // JWT verification removed as we're only using Facebook authentication

  // Check authentication status and load user data
  const checkAuth = async (): Promise<boolean> => {
    // Check if we have a Facebook token
    if (isLoggedInWithFacebook.value) {
      const success = await loadUserWithFacebookToken()
      if (success) return true
    }

    // Clear user state if no valid authentication
    user.value = null
    return false
  }

  const logout = async () => {
    // Get Facebook token
    const facebookToken = getFacebookToken()

    try {
      // Perform logout if we have a Facebook token
      if (facebookToken) {
        await FacebookAuthService.completeLogout()
      }
    } catch (err) {
      // Non-blocking
      console.error('Facebook logout failed:', err)
    }

    // Clear Facebook token
    setFacebookToken(null)
    user.value = null

    // Clear token cookies for SSR
    facebookTokenCookie.value = null

    // Best-effort Facebook SDK logout on client
    if (process.client && typeof window !== 'undefined' && (window as any).FB) {
      try {
        ;(window as any).FB.logout?.(() => {})
      } catch {}
    }

    // Navigate to login (client only)
    try {
      await navigateTo('/login')
    } catch {}
  }

  return { 
    user, 
    isLoggedIn, 
    isLoggedInWithFacebook,
    setFacebookToken,
    getFacebookToken,
    loadUserWithFacebookToken,
    checkAuth,
    logout 
  }
}
