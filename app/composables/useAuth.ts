import { ref, computed, readonly } from 'vue'

export interface User {
  id: string
  name: string
  email?: string
  picture?: string
  provider: 'facebook' | 'google' | 'local'
}

// Global state for auth - only initialize on client side
const user = ref<User | null>(null)
const token = ref<string | null>(null)

// Initialize from localStorage only on client side
if (typeof window !== 'undefined') {
  const storedUser = localStorage.getItem('auth_user')
  const storedToken = localStorage.getItem('auth_token')
  
  if (storedUser && storedToken) {
    try {
      user.value = JSON.parse(storedUser)
      token.value = storedToken
    } catch (e) {
      console.warn('Failed to parse stored auth data:', e)
      localStorage.removeItem('auth_user')
      localStorage.removeItem('auth_token')
    }
  }
}

export const useAuth = () => {
  const isLoggedIn = computed(() => !!user.value)

  const login = (userData: User, userToken: string) => {
    user.value = userData
    token.value = userToken
    
    // Store in localStorage for persistence
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_user', JSON.stringify(userData))
      localStorage.setItem('auth_token', userToken)
    }
  }

  const logout = () => {
    user.value = null
    token.value = null
    
    // Clear localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_user')
      localStorage.removeItem('auth_token')
      
      // Logout from Facebook if logged in via Facebook
      if ((window as any).FB) {
        ;(window as any).FB.logout()
      }
    }
  }

  const initializeAuth = () => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('auth_user')
      const storedToken = localStorage.getItem('auth_token')
      
      if (storedUser && storedToken) {
        try {
          user.value = JSON.parse(storedUser)
          token.value = storedToken
        } catch (e) {
          console.warn('Failed to parse stored auth data:', e)
          localStorage.removeItem('auth_user')
          localStorage.removeItem('auth_token')
        }
      }
    }
  }

  const loginWithFacebook = (facebookUser: any, accessToken: string) => {
    const userData: User = {
      id: facebookUser.id,
      name: facebookUser.name,
      email: facebookUser.email,
      picture: facebookUser.picture?.data?.url,
      provider: 'facebook'
    }
    
    login(userData, accessToken)
  }

  return {
    user: readonly(user),
    token: readonly(token),
    isLoggedIn,
    login,
    logout,
    initializeAuth,
    loginWithFacebook
  }
}
