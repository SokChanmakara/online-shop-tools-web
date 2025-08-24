// @ts-nocheck
import { useAuth } from '../composables/useAuth'

export default defineNuxtPlugin(() => {
  if (typeof window === 'undefined') return

  // Import the auth composable
  const { initializeAuth } = useAuth()
  
  // Initialize auth state from localStorage
  initializeAuth()
})
