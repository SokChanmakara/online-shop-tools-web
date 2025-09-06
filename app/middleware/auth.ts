export default defineNuxtRouteMiddleware((to, from) => {
  // This is a named middleware that can be used in pages
  // For now, we'll just allow all routes
  // You can add authentication logic here later
  
  console.log('Auth middleware called for route:', to.path)
  
  // Example: Check if user is authenticated
  const { $auth } = useNuxtApp()
  const auth = $auth as { loggedIn: boolean }
  if (!auth.loggedIn) {
    return navigateTo('/login')
  }
})