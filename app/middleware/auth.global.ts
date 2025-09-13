export default defineNuxtRouteMiddleware((to, from) => {
  // Runs on both server and client
  console.log('🔒 Auth middleware:', from?.path, '->', to.path)

  const publicRoutes = ['/login', '/auth']
  const isPublicRoute = publicRoutes.some((route) => to.path.startsWith(route))

  // Public routes
  if (isPublicRoute) {
    // If user is already authenticated and trying to access login, redirect to dashboard
    if (to.path.startsWith('/login')) {
      if (process.server) {
        const tokenCookie = useCookie<string | null>('jwt_token')
        if (tokenCookie.value) {
          console.log('🔄 [SSR] Authenticated user accessing /login, redirecting to /dashboard')
          return navigateTo('/dashboard/', { redirectCode: 302 })
        }
      } else if (process.client) {
        const token = localStorage.getItem('jwt_token')
        if (token) {
          console.log('🔄 Authenticated user trying to access login, redirecting to dashboard')
          return navigateTo('/dashboard/', { redirectCode: 302 })
        }
      }
    }
    console.log('✅ Allowing access to public route:', to.path)
    return
  }

  // Protected routes
  if (process.server) {
    // On the server, rely on cookies to avoid SSR/client mismatches
    const tokenCookie = useCookie<string | null>('jwt_token')

    if (!tokenCookie.value) {
      console.log('❌ [SSR] No token cookie found, redirecting to /login')
      return navigateTo('/login', { redirectCode: 302 })
    }

    if (to.path === '/' && tokenCookie.value) {
      console.log('🔄 [SSR] Authenticated user on root path, redirecting to /dashboard')
      return navigateTo('/dashboard/', { redirectCode: 302 })
    }

    console.log('✅ [SSR] Token cookie present, allowing access to:', to.path)
    return
  }

  // Client-side checks (can use localStorage/sessionStorage)
  if (process.client) {
    const isLoginFlow = from?.path === '/login' || !!sessionStorage.getItem('login_in_progress')
    if (isLoginFlow) {
      console.log('🔄 Login flow detected, allowing access')
      return
    }

    const token = localStorage.getItem('jwt_token')
    if (!token) {
      console.log('❌ No token found, redirecting to login')
      return navigateTo('/login', { redirectCode: 302 })
    }

    if (to.path === '/' && token) {
      console.log('🔄 Authenticated user on root path, redirecting to dashboard')
      return navigateTo('/dashboard/', { redirectCode: 302 })
    }

    // Basic token validation (non-blocking if parse fails)
    try {
      const parts = token.split('.')
      if (parts.length !== 3 || !parts[1]) {
        console.log('❌ Invalid token format, redirecting to login')
        localStorage.removeItem('jwt_token')
        return navigateTo('/login', { redirectCode: 302 })
      }

      const payload = JSON.parse(atob(parts[1]))
      const currentTime = Math.floor(Date.now() / 1000)
      if (payload.exp && payload.exp < currentTime) {
        console.log('🕒 Token expired, redirecting to login')
        localStorage.removeItem('jwt_token')
        return navigateTo('/login', { redirectCode: 302 })
      }

      console.log('✅ User authenticated, allowing access to:', to.path)
    } catch (error) {
      console.error('❌ Token validation error:', error)
      localStorage.removeItem('jwt_token')
      return navigateTo('/login', { redirectCode: 302 })
    }
  }
})