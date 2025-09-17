import { useAuth } from '@/composables/useAuth'
// middleware/auth.ts
export default defineNuxtRouteMiddleware(async (to, from) => {
  
  // Skip middleware on server-side to prevent hydration issues
  if (import.meta.server) return
  
  // Wait for DOM to be ready
  if (typeof window === 'undefined') return
  
  console.log('Auth middleware triggered for route:', to.path)
  
  try {
    const { isLoggedIn, initializeAuth } = useAuth()
    
    // Initialize auth state if not already done
    if (!isLoggedIn.value) {
      try {
        await initializeAuth()
      } catch (error) {
        console.error('Auth initialization failed:', error)
      }
    }
    
    // Check if user is authenticated
    const isAuthenticated = isLoggedIn.value
    console.log(' User authentication status:', isAuthenticated)
    
    // Debug: Log detailed user information
    if (isAuthenticated && useAuth().user.value) {
      const userData = useAuth().user.value
      console.log('  - Full User Object:', JSON.stringify(userData, null, 2))
    } else if (isAuthenticated) {
      console.log('User is authenticated but no user data available')
    } else {
      console.log(' User is not authenticated')
    }
    
    // If user is not logged in and trying to access protected route
    if (!isAuthenticated && to.path !== '/login') {
      console.log(' Access denied: User not authenticated, redirecting to login')
      return navigateTo('/login')
    }
    
    // If user is logged in and trying to access login page
    if (isAuthenticated && to.path === '/login') {
      console.log(' User already authenticated, redirecting to dashboard')
      return navigateTo('/')
    }
    
    console.log(' Access granted to route:', to.path)
  } catch (error) {
    console.error('Auth middleware error:', error)
    // On error, redirect to login for safety
    if (to.path !== '/login') {
      return navigateTo('/login')
    }
  }
})
