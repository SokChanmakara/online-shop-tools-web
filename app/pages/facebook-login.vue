<template>
  <div class="p-8 max-w-md mx-auto">
    <h1 class="text-2xl font-bold mb-6 text-center">Facebook Login</h1>
    
    <!-- Status Display -->
    <div v-if="statusMessage" class="mb-4 p-4 bg-blue-50 border border-blue-200 rounded">
      {{ statusMessage }}
    </div>
    
    <!-- Error Display -->
    <div v-if="error" class="mb-4 p-4 bg-red-50 border border-red-200 rounded text-red-700">
      {{ error }}
    </div>
    
    <!-- Official Facebook Login Button -->
    <div class="text-center mb-6">
      <div 
        class="fb-login-button" 
        data-width="" 
        data-size="large" 
        data-button-type="continue_with" 
        data-layout="default" 
        data-auto-logout-link="true" 
        data-use-continue-as="false"
        data-scope="public_profile,email"
        data-onlogin="checkLoginState"
      ></div>
    </div>
    
    <!-- User Info Display -->
    <div v-if="user" class="space-y-4">
      <div class="bg-green-50 border border-green-200 p-4 rounded">
        <h3 class="font-semibold text-green-800 mb-2">Welcome!</h3>
        <div class="flex items-center space-x-3">
          <img v-if="user.picture" :src="user.picture" :alt="user.name" class="w-12 h-12 rounded-full">
          <div>
            <p class="font-medium">{{ user.name }}</p>
            <p class="text-sm text-gray-600">{{ user.email }}</p>
          </div>
        </div>
      </div>
      
      <button
        @click="logout"
        class="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
      >
        Logout
      </button>
    </div>
    
    <!-- Debug Info -->
    <div class="mt-8 p-4 bg-gray-50 rounded text-sm">
      <h4 class="font-semibold mb-2">Debug Info:</h4>
      <p>SDK Status: {{ sdkReady ? '✅ Ready' : '⏳ Loading...' }}</p>
      <p>Login Status: {{ loginStatus || 'Checking...' }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const user = ref(null)
const statusMessage = ref('Initializing Facebook SDK...')
const error = ref('')
const sdkReady = ref(false)
const loginStatus = ref('')

// Initialize Facebook SDK
const initializeFB = () => {
  if (typeof window !== 'undefined' && window.FB) {
    window.FB.init({
      appId: import.meta.env.FACEBOOK_APP_ID,
      cookie: true,
      xfbml: true,
      version: 'v23.0'
    })
    
    sdkReady.value = true
    statusMessage.value = 'Facebook SDK initialized. You can now login.'
    
    // Check initial login status
    window.FB.getLoginStatus(function(response) {
      statusChangeCallback(response)
    })
  } else {
    setTimeout(initializeFB, 1000)
  }
}

// Handle login status changes
const statusChangeCallback = (response) => {
  console.log('statusChangeCallback', response)
  loginStatus.value = response.status
  
  if (response.status === 'connected') {
    statusMessage.value = 'Connected to Facebook'
    fetchUserInfo(response.authResponse.accessToken)
  } else if (response.status === 'not_authorized') {
    statusMessage.value = 'Please authorize this app'
    user.value = null
  } else {
    statusMessage.value = 'Please log in to Facebook'
    user.value = null
  }
}

// Fetch user information from Facebook Graph API
const fetchUserInfo = (accessToken) => {
  if (typeof window !== 'undefined' && window.FB) {
    window.FB.api('/me', { fields: 'name,email,picture' }, function(response) {
      if (response && !response.error) {
        user.value = {
          name: response.name,
          email: response.email,
          picture: response.picture?.data?.url,
          id: response.id
        }
        statusMessage.value = `Welcome, ${response.name}!`
        error.value = ''
      } else {
        error.value = 'Failed to fetch user information'
      }
    })
  }
}

// Global function for Facebook login button
if (typeof window !== 'undefined') {
  window.checkLoginState = function() {
    if (window.FB) {
      window.FB.getLoginStatus(function(response) {
        statusChangeCallback(response)
      })
    }
  }
}

// Logout function
const logout = () => {
  if (typeof window !== 'undefined' && window.FB) {
    window.FB.logout(function(response) {
      console.log('User logged out', response)
      user.value = null
      statusMessage.value = 'Logged out successfully'
      loginStatus.value = 'unknown'
    })
  }
}

onMounted(() => {
  // Wait for Facebook SDK to load
  const checkSDK = () => {
    if (typeof window !== 'undefined' && window.fbAsyncInit) {
      initializeFB()
    } else {
      setTimeout(checkSDK, 500)
    }
  }
  checkSDK()
})
</script>
