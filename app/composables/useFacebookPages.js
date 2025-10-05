import { ref, computed } from 'vue'
import FacebookAuthService from '~/service/FacebookAuthService'
import FacebookPostingService from '~/service/FacebookPostingService'

// Cache configuration
const CACHE_KEY = 'facebook_pages_cache'
const CACHE_EXPIRY = 30 * 60 * 1000 // 30 minutes in milliseconds

// Shared state across all instances
const pages = ref([])
const selectedPages = ref([])
const isLoading = ref(false)
const error = ref(null)
const lastFetchTime = ref(0)

export function useFacebookPages() {
  // Check if cached data is still valid
  function isCacheValid(timestamp) {
    return Date.now() - timestamp < CACHE_EXPIRY
  }

  // Get pages from cache
  function getCachedPages() {
    if (typeof window === 'undefined') return null
    
    try {
      const cached = localStorage.getItem(CACHE_KEY)
      if (!cached) return null
      
      const { pages: cachedPages, timestamp } = JSON.parse(cached)
      
      if (isCacheValid(timestamp)) {
        return { pages: cachedPages, timestamp }
      } else {
        // Cache expired, remove it
        localStorage.removeItem(CACHE_KEY)
        return null
      }
    } catch (err) {
      console.error('Error reading cache:', err)
      localStorage.removeItem(CACHE_KEY)
      return null
    }
  }

  // Save pages to cache
  function setCachedPages(pagesData) {
    if (typeof window === 'undefined') return
    
    try {
      const timestamp = Date.now()
      const cacheData = {
        pages: pagesData,
        timestamp
      }
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData))
      lastFetchTime.value = timestamp
    } catch (err) {
      console.error('Error saving to cache:', err)
    }
  }

  // Clear pages cache
  function clearPagesCache() {
    if (typeof window === 'undefined') return
    localStorage.removeItem(CACHE_KEY)
    pages.value = []
    selectedPages.value = []
    lastFetchTime.value = 0
  }

  // Load Facebook pages with caching
  async function loadPages(forceRefresh = false) {
    // Skip during SSR
    if (typeof window === 'undefined') return
    
    // If we already have fresh data in memory and not forcing refresh, skip
    if (!forceRefresh && pages.value.length > 0 && isCacheValid(lastFetchTime.value)) {
      return
    }
    
    try {
      isLoading.value = true
      error.value = null

      // Check cache first (unless forced refresh)
      if (!forceRefresh) {
        const cached = getCachedPages()
        if (cached) {
          pages.value = cached.pages
          lastFetchTime.value = cached.timestamp
          console.log('Loaded pages from cache:', pages.value)
          return
        }
      }

      // Cache miss or forced refresh - fetch from API
      const token = FacebookAuthService.getToken()
      if (!token) {
        throw new Error('No Facebook token found. Please login first.')
      }

      const response = await FacebookPostingService.getPages(token)
      const pagesData = response || []
      
      // Update state and cache
      pages.value = pagesData
      setCachedPages(pagesData)
      
      console.log('Loaded pages from API:', pagesData)
    } catch (err) {
      console.error('Error loading pages:', err)
      error.value = err.message
      
      // Fallback to mock pages for testing when API fails
      console.log('Using mock pages for testing...')
      const mockPages = [
        {
          id: 'page_123',
          name: 'Tech Store Official',
          access_token: 'mock_token_1'
        },
        {
          id: 'page_456', 
          name: 'Electronics Hub',
          access_token: 'mock_token_2'
        },
        {
          id: 'page_789',
          name: 'Gadget Paradise',
          access_token: 'mock_token_3'
        }
      ]
      pages.value = mockPages
    } finally {
      isLoading.value = false
    }
  }

  // Refresh pages (force API call)
  async function refreshPages() {
    await loadPages(true)
  }

  // Toggle all Facebook pages
  function toggleAllPages() {
    if (allSelected.value) {
      selectedPages.value = []
    } else {
      selectedPages.value = pages.value.map((page) => page.id)
    }
  }

  // Computed properties
  const allSelected = computed(() => {
    return pages.value.length > 0 && selectedPages.value.length === pages.value.length
  })

  const isIndeterminate = computed(() => {
    return selectedPages.value.length > 0 && selectedPages.value.length < pages.value.length
  })

  const selectedPage = computed(() => {
    if (selectedPages.value.length === 1) {
      return pages.value.find((p) => p.id === selectedPages.value[0])
    }
    return null
  })

  // Get cache status for debugging
  const cacheStatus = computed(() => {
    if (lastFetchTime.value === 0) return 'No cache'
    const age = Date.now() - lastFetchTime.value
    const remaining = CACHE_EXPIRY - age
    
    if (remaining <= 0) return 'Cache expired'
    
    const minutes = Math.floor(remaining / (60 * 1000))
    const seconds = Math.floor((remaining % (60 * 1000)) / 1000)
    return `Cache expires in ${minutes}m ${seconds}s`
  })

  return {
    // State
    pages: readonly(pages),
    selectedPages,
    isLoading: readonly(isLoading),
    error: readonly(error),
    
    // Computed
    allSelected,
    isIndeterminate,
    selectedPage,
    cacheStatus,
    
    // Methods
    loadPages,
    refreshPages,
    toggleAllPages,
    clearPagesCache,
    
    // Cache utilities
    isCacheValid: (timestamp) => isCacheValid(timestamp),
    getCacheAge: () => lastFetchTime.value ? Date.now() - lastFetchTime.value : 0
  }
}
