<template>
  <div class="p-6">
    <h1 class="text-xl font-bold">Facebook User Data</h1>
   
    <div v-if="loading" class="p-4 bg-blue-50 border border-blue-200 rounded">
      <p class="text-blue-700">Loading user data...</p>
    </div>

    
    <!-- User profile information -->
    <div v-if="user" class="p-4 bg-gray-100 rounded overflow-auto mb-4">
      <h2 class="text-lg font-semibold mb-2">User Profile</h2>
      <pre>{{ user.name }}</pre>
      <img v-if="user.picture?.data?.url" :src="user.picture.data.url" alt="Profile Picture" class="w-24 h-24 rounded-full mb-2"/>
    </div>
    
   
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import FacebookAuthService from '~/service/FacebookAuthService'

const user = ref(null)
const error = ref(null)
const loading = ref(true)
const accessToken = ref(null)
const storedToken = ref(null)
const showTokenDetails = ref(false)
const socialAccounts = ref([])

// API base URL
const apiBaseUrl = 'http://localhost:3000/auth'

// We'll get the token from the backend when needed
const tokenUrl = `${apiBaseUrl}/token/facebook`

// Function to get the correct Facebook token from the backend
const setCorrectFacebookToken = async () => {
  if (!process.client) return
  
  try {
    error.value = 'Requesting token from backend...'
    loading.value = true
    
    // First get existing token for authorization
    const existingToken = localStorage.getItem('facebook_token')
    
    console.log('Getting Facebook token from /token/facebook endpoint')
    
    // Get the Facebook token directly from the Facebook token endpoint
    const response = await fetch(`${apiBaseUrl}/token/facebook`, {
      method: 'GET',
      headers: {
        'Authorization': existingToken ? `Bearer ${existingToken}` : '',
        'Content-Type': 'application/json'
      }
    })
    
    console.log('Token endpoint response status:', response.status, response.statusText)
    
    if (!response.ok) {
      error.value = `Failed to get Facebook token: ${response.status} ${response.statusText}`
      
      // Try regular token endpoint as fallback
      try {
        const fallbackResponse = await fetch(`${apiBaseUrl}/token`, {
          method: 'GET',
          headers: {
            'Authorization': existingToken ? `Bearer ${existingToken}` : '',
            'Content-Type': 'application/json'
          }
        })
        
        if (!fallbackResponse.ok) {
          if (confirm('Authentication failed. Would you like to log out and try again?')) {
            // Clear tokens and redirect to login
            localStorage.removeItem('facebook_token')
            const facebookTokenCookie = useCookie('facebook_token')
            if (facebookTokenCookie) facebookTokenCookie.value = null
            window.location.href = '/login'
          }
          return
        }
        
        const fallbackTokenData = await fallbackResponse.json()
        if (!fallbackTokenData.accessToken) {
          error.value = 'Backend did not return a valid token'
          return
        }
        
        // Use fallback token
        const newToken = fallbackTokenData.accessToken
        console.log('Using fallback token (first 10 chars):', newToken.substring(0, 10) + '...')
        
        // Update localStorage and cookie with the token
        localStorage.setItem('facebook_token', newToken)
        FacebookAuthService.setDirectFacebookToken(newToken)
        storedToken.value = newToken
        accessToken.value = newToken
        error.value = 'Using fallback token (may not work with Facebook API)'
      } catch (fallbackErr) {
        console.error('Fallback token fetch failed:', fallbackErr)
      }
      
      return
    }
    
    // Get the Facebook token from the response
    const tokenData = await response.json()
    console.log('Token response:', tokenData)
    
    const newToken = tokenData.accessToken
    
    if (!newToken || !newToken.startsWith('EAA')) {
      error.value = 'Backend did not return a valid Facebook token'
      return
    }
    
    console.log('Successfully got Facebook token (first 10 chars):', newToken.substring(0, 10) + '...')
    
    // Update localStorage and cookie with the correct token
    localStorage.setItem('facebook_token', newToken)
    
    // Also update the FacebookAuthService and cookie
    FacebookAuthService.setDirectFacebookToken(newToken)
    
    // Update our local refs
    storedToken.value = newToken
    accessToken.value = newToken
    
    error.value = 'Facebook token successfully updated!'
    loading.value = false
    
    // Now fetch the data with the new token
    await fetchUserData()
  } catch (err) {
    console.error('Token fetch error:', err)
    error.value = `Failed to get token: ${err.message}`
    loading.value = false
  }
}

// Function to get token and user data
const fetchUserData = async () => {
  try {
    error.value = null
    loading.value = true
    
    console.log('Fetching user data...')
    
    // Get token from localStorage
    storedToken.value = process.client ? localStorage.getItem('facebook_token') : null
    
    if (!storedToken.value) {
      error.value = 'No authentication token found. Please log in.'
      loading.value = false
      return
    }
    
    // Check if token looks like a Facebook token (should start with EAA)
    const isValidTokenFormat = storedToken.value && storedToken.value.startsWith('EAA')
    
    // Use the token from storage for now
    accessToken.value = storedToken.value
    
    // If token doesn't look like a Facebook token, try to get the correct one automatically
    if (!isValidTokenFormat) {
      console.warn('Token does not appear to be a valid Facebook token format')
      error.value = 'Warning: The stored token is not a Facebook token. Getting a fresh token automatically...'
      
      await setCorrectFacebookToken()
      
      // If that worked, return so we don't continue with the invalid token
      if (accessToken.value && accessToken.value.startsWith('EAA')) {
        console.log('Successfully refreshed token to Facebook format')
        return // The setCorrectFacebookToken function will call fetchUserData again
      }
    }
    
    // Step 2: Make direct API call with the Facebook token
    console.log('Fetching user data with Facebook token...')
    try {
      // Make a direct API call instead of using FacebookAuthService
      const response = await fetch(`${apiBaseUrl}/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken.value}`,
          'Content-Type': 'application/json'
        }
      })
      
      console.log('API response status:', response.status, response.statusText)
      
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`)
      }
      
      const userData = await response.json()
      user.value = userData
      console.log('User data fetched successfully:', userData)
    } catch (userError) {
      console.error('User data fetch error:', userError)
      error.value = 'Failed to fetch user data: ' + (userError.message || 'Unknown error')
    }
  } catch (err) {
    console.error('Overall fetch error:', err)
    error.value = err.message || 'Unknown error'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (process.client) {
    fetchUserData()
  }
})
</script>
