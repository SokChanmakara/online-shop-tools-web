export default defineNuxtRouteMiddleware((to, from) => {
  // Runs on both server and client
  console.log('Auth middleware:', from?.path, '->', to.path)

  const publicRoutes = ['/login', '/auth']
  const isPublicRoute = publicRoutes.some((route) => to.path.startsWith(route))

  // Public routes
  if (isPublicRoute) {
    // If user is already authenticated and trying to access login, redirect to dashboard
    if (to.path.startsWith('/login')) {
      if (process.server) {
        const tokenCookie = useCookie<string | null>('facebook_token')
        if (tokenCookie.value) {
          console.log('[SSR] Authenticated user accessing /login, redirecting to /dashboard')
          return navigateTo('/dashboard/')
        }
      } else if (process.client) {
        const token = localStorage.getItem('facebook_token')
        if (token) {
          console.log('Authenticated user trying to access login, redirecting to dashboard')
          return navigateTo('/dashboard/')
        }
      }
    }
    console.log('Allowing access to public route:', to.path)
    return
  }

  // Protected routes
  if (process.server) {
    // On the server, rely on cookies to avoid SSR/client mismatches
    const tokenCookie = useCookie<string | null>('facebook_token')

    if (!tokenCookie.value) {
      console.log('[SSR] No token cookie found, redirecting to /login')
      return navigateTo('/login')
    }

    if (to.path === '/' && tokenCookie.value) {
      console.log('[SSR] Authenticated user on root path, redirecting to /dashboard')
      return navigateTo('/dashboard/')
    }

    console.log('[SSR] Token cookie present, allowing access to:', to.path)
    return
  }

  // Client-side checks (can use localStorage/sessionStorage)
  if (process.client) {
    const isLoginFlow = from?.path === '/login' || !!sessionStorage.getItem('login_in_progress')
    if (isLoginFlow) {
      console.log('Login flow detected, allowing access')
      return
    }

    const token = localStorage.getItem('facebook_token')
    if (!token) {
      console.log('No token found, redirecting to login')
      return navigateTo('/login')
    }

    if (to.path === '/' && token) {
      console.log('Authenticated user on root path, redirecting to dashboard')
      return navigateTo('/dashboard/')
    }

    // With Facebook token, we don't need to validate the format
    // We assume if the token exists, it's valid
    // The actual validation happens when we try to use it with the Facebook API
    console.log('User authenticated with Facebook token, allowing access to:', to.path)
  }
})