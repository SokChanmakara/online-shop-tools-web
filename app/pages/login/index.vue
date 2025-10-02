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
const { login, loginWithAuthCode, isLoggedIn, logout, user } = useAuth()
const router = useRouter()

// State
const isLoading = ref(false)
const error = ref(null)
const email = ref('')
const password = ref('')
const errorMessage = computed(() => error.value)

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

const handleEmailLogin = async () => {
  try {
    isLoading.value = true
    error.value = null
    // This is a placeholder for email/password login
    // You would implement actual email/password authentication here
    console.log('Email login not implemented yet')
    error.value = 'Email login not implemented yet'
  } catch (err) {
    error.value = err.message
  } finally {
    isLoading.value = false
  }
}

const navigateToDashboard = async () => {
  await navigateTo('/dashboard')
}

const handleLogout = async () => {
  try {
    isLoading.value = true
    await logout()
    // Redirect to landing page after logout
    await navigateTo('/landing/HomePage')
  } catch (err) {
    error.value = err.message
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
      await navigateTo('/dashboard')
      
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
    await navigateTo('/dashboard')
  }
})

</script>
<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8"
  >
    <div class="max-w-md w-full space-y-8">
      <div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Sign in to your account
        </h2>
        <!-- <p class="mt-2 text-center text-sm text-gray-600">
          Welcome back! Please sign in to continue.
        </p> -->
      </div>

      <div class="mt-8 space-y-6" v-if="!isLoggedIn">
        <div class="space-y-4">
       
          <!-- Email/Password Form (placeholder) -->
          <!-- <form class="space-y-4" @submit.prevent="handleEmailLogin">
            <div>
              <label for="email" class="sr-only">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autocomplete="email"
                required
                class="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Email address"
                v-model="email"
              />
            </div>
            <div>
              <label for="password" class="sr-only">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autocomplete="current-password"
                required
                class="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Password"
                v-model="password"
              />
            </div>

            <button
              type="submit"
              class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Sign in
            </button>
          </form> -->
        </div>
      </div>

      <!-- Logged in state -->
      <!-- <div v-else class="text-center space-y-4">
        <div class="flex items-center justify-center space-x-4">
          <img
            v-if="user?.picture"
            :src="user.picture"
            :alt="user.name"
            class="w-16 h-16 rounded-full"
          />
          <div class="text-left">
            <h3 class="text-lg font-medium text-gray-900">Welcome back!</h3>
            <p class="text-sm text-gray-600">{{ user?.name }}</p>
            <p class="text-xs text-gray-500">{{ user?.email }}</p>
          </div>
        </div>

        <div class="space-y-2">
          <button
            @click="navigateToDashboard"
            class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Go to Dashboard
          </button>

          <button
            @click="handleLogout"
            class="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Sign out
          </button>
        </div>
      </div> -->

      <!-- Error message -->
      <div
        v-if="errorMessage"
        class="bg-red-50 border border-red-200 rounded-md p-4"
      >
        <div class="flex">
          <Icon name="mdi:alert-circle" class="w-5 h-5 text-red-400" />
          <div class="ml-3">
            <p class="text-sm text-red-800">{{ errorMessage }}</p>
          </div>
        </div>
      </div>
      <!-- Divider -->
      <div class="relative">
        <div class="absolute inset-0 flex items-center">
          <div class="w-full border-t border-gray-300" />
        </div>
        <!-- <div class="relative flex justify-center text-sm">
          <span class="px-2 bg-gray-50 text-gray-500">Or continue with</span>
        </div> -->
      </div>
      <div class="flex justify-center items-center w-full">
        <button
          @click="handleFacebookLogin"
          class="flex items-center justify-center w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <Icon name="mdi:facebook" class="w-5 h-5 mr-2" />
          Continue with Facebook
        </button>
      </div>
    </div>
  </div>
</template>
