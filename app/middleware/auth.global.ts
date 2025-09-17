export default defineNuxtRouteMiddleware((to, from) => {
  console.log('🔒 Auth middleware:', from?.path, '->', to.path)

  const publicRoutes = ['/login', '/auth']
  const isPublicRoute = publicRoutes.some((route) => to.path.startsWith(route))

  // Helper function to check for Facebook token only
  const hasValidFacebookToken = () => {
    if (process.server) {
      const fbCookie = useCookie<string | null>('facebook_token')
      return !!(fbCookie.value && (fbCookie.value.startsWith('EAA') || fbCookie.value.startsWith('EAB')))
    } else if (process.client) {
      const fbToken = localStorage.getItem('facebook_token')
      return !!(fbToken && (fbToken.startsWith('EAA') || fbToken.startsWith('EAB')))
    }
    return false
  }

  // Public routes
  if (isPublicRoute) {
    // If user is already authenticated and trying to access login, redirect to dashboard
    if (to.path.startsWith('/login') && hasValidFacebookToken()) {
      console.log('🔄 Authenticated user trying to access login, redirecting to dashboard')
      return navigateTo('/dashboard/', { redirectCode: 302 })
    }
    console.log('✅ Allowing access to public route:', to.path)
    return
  }

  // Root path redirect
  if (to.path === '/' && hasValidFacebookToken()) {
    console.log('🔄 Authenticated user on root path, redirecting to dashboard')
    return navigateTo('/dashboard/', { redirectCode: 302 })
  }

  // Protected routes - only check for Facebook token
  if (!hasValidFacebookToken()) {
    // Allow login flow in progress
    if (process.client && (from?.path === '/login' || !!sessionStorage.getItem('login_in_progress'))) {
      console.log('🔄 Login flow detected, allowing access')
      return
    }
    
    console.log('❌ No valid Facebook token found, redirecting to login')
    return navigateTo('/login', { redirectCode: 302 })
  }

  console.log('✅ Valid Facebook token found, allowing access to:', to.path)
})