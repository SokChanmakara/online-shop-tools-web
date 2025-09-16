<template>
  <div class="container mx-auto p-4">
    <h1 class="text-2xl font-bold mb-4">Delivery Page</h1>
    <p class="mb-6">Welcome to the delivery page!</p>
    
    <!-- Loading state -->
    <div v-if="isLoading" class="flex items-center justify-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      <span class="ml-2">Loading pages...</span>
    </div>
    
    <!-- Error state -->
    <div v-else-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
      <strong>Error:</strong> {{ error }}
      <div class="mt-2">
        <button 
          @click="fetchPages"
          class="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors"
        >
          Retry
        </button>
      </div>
    </div>
    
    <!-- Pages data -->
    <div v-else-if="pages && pages.length > 0" class="space-y-4">
      <h2 class="text-xl font-semibold">Your Facebook Pages</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div 
          v-for="page in pages" 
          :key="page.id"
          class="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
        >
          <h3 class="font-medium text-lg mb-2">{{ page.name }}</h3>
          <p class="text-sm text-gray-600 mb-2">ID: {{ page.id }}</p>
          <p class="text-sm text-gray-600">Access Token: {{ page.access_token ? 'Available' : 'Not available' }}</p>
        </div>
      </div>
    </div>
    
    <!-- No pages found -->
    <div v-else class="text-center py-8 text-gray-500">
      No Facebook pages found.
    </div>
  </div>
</template>

<script setup>
import FacebookPostingService from '~/service/FacebookPostingService';
import FacebookAuthService from '~/service/FacebookAuthService';

definePageMeta({
  title: 'Delivery',
  middleware: 'auth'
})

// Reactive data
const pages = ref([])
const isLoading = ref(true)
const error = ref(null)

// Fetch pages data
const fetchPages = async () => {
  try {
    isLoading.value = true
    error.value = null
    
    // Get the Facebook token from the auth service
    const token = FacebookAuthService.getToken()
    
    console.log('Facebook token check:', {
      hasToken: !!token,
      tokenLength: token ? token.length : 0,
      tokenPrefix: token ? token.substring(0, 10) + '...' : 'N/A'
    })
    
    if (!token) {
      throw new Error('No Facebook token found. Please log in again.')
    }
    
    console.log('Fetching pages with token...')
    const pagesData = await FacebookPostingService.getPages(token)
    
    console.log('Pages data received:', pagesData)
    pages.value = pagesData || []
    
  } catch (err) {
    console.error('Error fetching pages:', err)
    error.value = err.message || 'Failed to fetch Facebook pages'
  } finally {
    isLoading.value = false
  }
}

// Fetch pages on component mount
onMounted(() => {
  fetchPages()
})
</script>