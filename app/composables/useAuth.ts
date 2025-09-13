import type { ComputedRef } from 'vue'
import FacebookAuthService from '~/service/FacebookAuthService'

type AuthUser = any | null

/**
 * Nuxt composable: useAuth
 * - Single source of truth for auth state and actions
 * - SSR-safe token handling using cookies; client uses localStorage + cookie
 */
export const useAuth = () => {
  // Global user state across app (SSR-friendly)
  const user = useState<AuthUser>('auth_user', () => null)

  // Cookie visible on server for middleware/SSR checks
  const tokenCookie = useCookie<string | null>('jwt_token', {
    sameSite: 'lax',
    secure: false, // set true if serving over HTTPS
    path: '/',
  })

  // Facebook token cookie for SSR support
  const facebookTokenCookie = useCookie<string | null>('facebook_token', {
    sameSite: 'lax',
    secure: false,
    path: '/',
  })

  const isLoggedIn: ComputedRef<boolean> = computed(() => {
    if (process.client) return !!localStorage.getItem('jwt_token')
    return !!tokenCookie.value
  })

  const hasFacebookToken: ComputedRef<boolean> = computed(() => {
    if (process.client) return !!localStorage.getItem('facebook_token')
    return !!facebookTokenCookie.value
  })

  const setToken = (token: string | null) => {
    // Keep cookie in sync for SSR middleware
    tokenCookie.value = token
    if (process.client) {
      if (token) localStorage.setItem('jwt_token', token)
      else localStorage.removeItem('jwt_token')
    }
  }

  const setFacebookToken = (token: string | null) => {
    // Keep cookie in sync for SSR middleware
    facebookTokenCookie.value = token
    if (process.client) {
      if (token) localStorage.setItem('facebook_token', token)
      else localStorage.removeItem('facebook_token')
    }
  }

  const getFacebookToken = () => {
    if (process.client) {
      return localStorage.getItem('facebook_token')
    }
    return facebookTokenCookie.value
  }

  const logout = async () => {
    // Read token (client preferred)
    const token = process.client
      ? localStorage.getItem('jwt_token')
      : tokenCookie.value

    try {
      if (token) await FacebookAuthService.logout(token)
    } catch (err) {
      // Non-blocking
      console.error('Backend logout failed:', err)
    }

    // Clear client/server tokens
    setToken(null)
    setFacebookToken(null)
    user.value = null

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

  return { user, isLoggedIn, hasFacebookToken, setToken, setFacebookToken, getFacebookToken, logout }
}
