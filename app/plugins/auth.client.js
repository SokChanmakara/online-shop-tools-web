// plugins/auth.client.js
export default defineNuxtPlugin(async () => {
  if (process.client) {
    // Only run on client side
    try {
      const { initializeAuth } = useAuth()
      await initializeAuth()
    } catch (error) {
      console.error('Failed to initialize auth:', error)
    }
  }
})
