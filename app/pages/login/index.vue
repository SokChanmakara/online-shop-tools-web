<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
    <div class="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h1>
        <p class="text-gray-600">Sign in to your account</p>
      </div>

      <!-- Error Display -->
      <div v-if="error" class="mb-6">
        <div class="bg-red-50 border border-red-200 rounded-lg p-4">
          <div class="flex items-start">
            <Icon name="heroicons:exclamation-triangle" class="w-5 h-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
            <div class="text-sm">
              <p class="text-red-800 font-medium mb-1">Authentication Error</p>
              <p class="text-red-700">{{ error }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Facebook Login Button -->
      <div class="space-y-4">
        <Button
          :loading="isLoading"
          @click="handleFacebookLogin"
          class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-3"
        >
          <Icon name="logos:facebook" class="w-5 h-5" />
          {{ isLoading ? 'Signing in...' : 'Continue with Facebook' }}
        </Button>
      </div>

      <!-- Divider -->
      <div class="my-6 flex items-center">
        <div class="flex-1 border-t border-gray-300"></div>
        <span class="px-3 text-sm text-gray-500">Or</span>
        <div class="flex-1 border-t border-gray-300"></div>
      </div>

      <!-- Demo Notice -->
      <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div class="flex items-start">
          <Icon name="heroicons:information-circle" class="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
          <div class="text-sm">
            <p class="text-blue-800 font-medium mb-1">Demo Authentication</p>
            <p class="text-blue-700">This app uses Facebook OAuth for secure authentication. Click the button above to sign in.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuth } from '../../composables/useAuth'
import { useRouter } from 'vue-router'

// Page meta
definePageMeta({
  layout: false,
  auth: false,
  middleware: [] // No auth middleware for login page
})

// Composables
const { login, loginWithAuthCode, isLoggedIn } = useAuth()
const router = useRouter()

// State
const isLoading = ref(false)
const error = ref(null)

// Methods
const handleFacebookLogin = async () => {
  try {
    isLoading.value = true
    error.value = null
    await login()
    // Redirect will be handled by the login method
  } catch (error) {
    console.error('Login failed:', error)
    error.value = error.message
  } finally {
    isLoading.value = false
  }
}

// Handle Facebook redirect
const handleFacebookRedirect = async () => {
  if (typeof window === 'undefined') return
  
  const urlParams = new URLSearchParams(window.location.search)
  const code = urlParams.get('code')
  const state = urlParams.get('state')
  const fbError = urlParams.get('error')
  const errorDescription = urlParams.get('error_description')

  console.log('Auth code:', code ? 'RECEIVED' : 'MISSING')
  console.log('State:', state)

  if (fbError) {
    console.error('Facebook login error:', fbError)
    error.value = `Facebook login error: ${errorDescription || fbError}`
    return
  }

  if (code && state === 'redirect_login') {
    console.log('Processing Facebook authorization code on login page...')
    
    // Clear URL parameters
    const newUrl = window.location.origin + window.location.pathname
    window.history.replaceState({}, document.title, newUrl)
    
    try {
      isLoading.value = true
      
      // Get stored redirect URI
      let redirectUri
      try {
        redirectUri = sessionStorage.getItem('login_redirect_uri') || (window.location.origin + window.location.pathname)
      } catch {
        redirectUri = window.location.origin + window.location.pathname
      }
      
      console.log('Processing auth code with backend...')
      console.log('Using redirect URI:', redirectUri)
      
      // Use the loginWithAuthCode method
      await loginWithAuthCode(code, redirectUri)
      
      console.log('Login successful, redirecting to dashboard...')
      
      // Redirect to dashboard
      router.push('/')
      
    } catch (authError) {
      console.error('Authentication failed:', authError)
      error.value = `Authentication failed: ${authError.message}`
    } finally {
      isLoading.value = false
      try { 
        sessionStorage.removeItem('login_in_progress')
        sessionStorage.removeItem('login_redirect_uri')
      } catch {}
    }
  }
}

// Auto-redirect if already logged in
onMounted(async () => {
  console.log('Login page mounted')
  
  // Check for Facebook redirect first
  await handleFacebookRedirect()
  
  // Then check if already logged in
  if (isLoggedIn.value) {
    console.log('User already logged in, redirecting...')
    router.push('/')
  }
})
</script>
