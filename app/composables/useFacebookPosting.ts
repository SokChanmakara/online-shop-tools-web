import { ref, computed } from 'vue'
import FacebookPostingService from '~/service/FacebookPostingService'
import FacebookAuthService from '~/service/FacebookAuthService'
import { useAuth } from './useAuth'

interface FacebookPage {
  id: string
  name: string
  access_token: string
  category: string
  tasks?: string[]
}

interface PostData {
  message: string
  link?: string
  published?: boolean
  scheduled_publish_time?: string
  targeting?: {
    countries?: string[]
    cities?: Array<{ key: string; name: string }>
  }
}

interface PhotoData {
  url?: string
  file?: File
  caption?: string
  published?: boolean
  scheduled_publish_time?: string
}

export const useFacebookPosting = () => {
  // State
  const pages = ref<FacebookPage[]>([])
  const selectedPage = ref<FacebookPage | null>(null)
  const isLoading = ref(false)
  const isPosting = ref(false)
  const error = ref<string | null>(null)
  const lastPostResult = ref<any>(null)
  const permissions = ref<{
    hasRequiredPermissions: boolean
    grantedPermissions: string[]
    missingPermissions: string[]
  } | null>(null)

  // Get auth composable
  const { isLoggedIn } = useAuth()

  // Computed
  const canPost = computed(() => {
    return isLoggedIn.value && 
           selectedPage.value && 
           permissions.value?.hasRequiredPermissions && 
           !isPosting.value
  })

  const hasPages = computed(() => pages.value.length > 0)

  // Helper to get JWT token
  const getToken = () => {
    if (process.client) {
      return localStorage.getItem('jwt_token')
    }
    return null
  }

  // Login with Facebook
  const loginWithFacebook = async () => {
    error.value = null
    isLoading.value = true

    try {
      const result = await FacebookPostingService.loginWithFacebook()
      console.log('✅ Facebook login successful:', result)
      
      // After successful login, load pages
      await loadPages()
      
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Facebook login failed'
      console.error('❌ Facebook login failed:', err)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // Load user's Facebook pages
  const loadPages = async () => {
    if (!isLoggedIn.value) {
      error.value = 'User not logged in'
      return
    }

    isLoading.value = true
    error.value = null

    try {
      // Try to get Facebook access token from SDK first
      let facebookAccessToken: string | null = null
      
      try {
        facebookAccessToken = await FacebookPostingService.getCurrentUserAccessToken()
        console.log('🔑 Got Facebook access token from SDK')
      } catch (sdkError) {
        console.log('⚠️ Facebook SDK not available, trying backend...')
        
        // Fallback to backend if available
        const token = getToken()
        if (token) {
          try {
            facebookAccessToken = await FacebookAuthService.getFacebookAccessToken(token)
            console.log('🔑 Got Facebook access token from backend')
          } catch (backendError) {
            console.log('⚠️ Backend access token fetch failed, user may need to re-authenticate')
          }
        }
      }
      
      if (!facebookAccessToken) {
        throw new Error('No Facebook access token available. Please log in with Facebook.')
      }
      
      // Get pages directly from Facebook Graph API
      const response = await FacebookPostingService.getUserPages(facebookAccessToken)
      pages.value = response.pages || []
      
      // Auto-select first page if only one exists
      if (pages.value.length === 1 && pages.value[0]) {
        selectedPage.value = pages.value[0]
      }

      console.log('📄 Loaded Facebook pages:', pages.value)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load pages'
      console.error('❌ Failed to load pages:', err)
    } finally {
      isLoading.value = false
    }
  }

  // Select a page for posting
  const selectPage = (page: FacebookPage) => {
    selectedPage.value = page
    console.log('📄 Selected page:', page.name)
  }

  // Validate permissions for the current user
  const validatePermissions = async () => {
    if (!isLoggedIn.value) {
      error.value = 'User not logged in'
      return false
    }

    try {
      const token = getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      // For now, we'll assume permissions are valid if user is logged in
      // In a real implementation, you'd want to check this through your backend
      permissions.value = {
        hasRequiredPermissions: true,
        grantedPermissions: ['pages_show_list', 'pages_manage_posts'],
        missingPermissions: []
      }

      return true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to validate permissions'
      console.error('❌ Failed to validate permissions:', err)
      return false
    }
  }

  // Post text content to Facebook
  const postToFacebook = async (postData: PostData) => {
    if (!canPost.value) {
      throw new Error('Cannot post: missing requirements')
    }

    if (!selectedPage.value) {
      throw new Error('No page selected')
    }

    isPosting.value = true
    error.value = null

    try {
      const result = await FacebookPostingService.postToPage(
        selectedPage.value.id,
        selectedPage.value.access_token,
        postData
      )

      lastPostResult.value = result
      console.log('✅ Successfully posted to Facebook:', result)
      
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to post to Facebook'
      console.error('❌ Failed to post to Facebook:', err)
      throw err
    } finally {
      isPosting.value = false
    }
  }

  // Post photo to Facebook
  const postPhotoToFacebook = async (photoData: PhotoData) => {
    if (!canPost.value) {
      throw new Error('Cannot post: missing requirements')
    }

    if (!selectedPage.value) {
      throw new Error('No page selected')
    }

    isPosting.value = true
    error.value = null

    try {
      let result

      if (photoData.file) {
        // Upload file first, then publish
        const uploadResult = await FacebookPostingService.uploadPhoto(
          selectedPage.value.id,
          selectedPage.value.access_token,
          photoData.file
        )

        // If we want to publish with caption, we need to update the photo
        if (photoData.caption) {
          result = await FacebookPostingService.postPhotoToPage(
            selectedPage.value.id,
            selectedPage.value.access_token,
            {
              url: `https://graph.facebook.com/${uploadResult.id}/picture`,
              caption: photoData.caption,
              published: photoData.published,
              scheduled_publish_time: photoData.scheduled_publish_time
            }
          )
        } else {
          result = uploadResult
        }
      } else if (photoData.url) {
        // Post photo by URL
        result = await FacebookPostingService.postPhotoToPage(
          selectedPage.value.id,
          selectedPage.value.access_token,
          {
            url: photoData.url,
            caption: photoData.caption,
            published: photoData.published,
            scheduled_publish_time: photoData.scheduled_publish_time
          }
        )
      } else {
        throw new Error('Either file or URL must be provided for photo post')
      }

      lastPostResult.value = result
      console.log('✅ Successfully posted photo to Facebook:', result)
      
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to post photo to Facebook'
      console.error('❌ Failed to post photo to Facebook:', err)
      throw err
    } finally {
      isPosting.value = false
    }
  }

  // Get page posts
  const getPagePosts = async (limit = 10) => {
    if (!selectedPage.value) {
      throw new Error('No page selected')
    }

    isLoading.value = true
    error.value = null

    try {
      const result = await FacebookPostingService.getPagePosts(
        selectedPage.value.id,
        selectedPage.value.access_token,
        limit
      )

      console.log('📄 Fetched page posts:', result)
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch page posts'
      console.error('❌ Failed to fetch page posts:', err)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // Update a post
  const updatePost = async (postId: string, updateData: { message: string }) => {
    if (!selectedPage.value) {
      throw new Error('No page selected')
    }

    isPosting.value = true
    error.value = null

    try {
      const result = await FacebookPostingService.updatePost(
        postId,
        selectedPage.value.access_token,
        updateData
      )

      console.log('✅ Successfully updated Facebook post:', result)
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to update post'
      console.error('❌ Failed to update post:', err)
      throw err
    } finally {
      isPosting.value = false
    }
  }

  // Delete a post
  const deletePost = async (postId: string) => {
    if (!selectedPage.value) {
      throw new Error('No page selected')
    }

    isPosting.value = true
    error.value = null

    try {
      const result = await FacebookPostingService.deletePost(
        postId,
        selectedPage.value.access_token
      )

      console.log('✅ Successfully deleted Facebook post:', result)
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to delete post'
      console.error('❌ Failed to delete post:', err)
      throw err
    } finally {
      isPosting.value = false
    }
  }

  // Clear error
  const clearError = () => {
    error.value = null
  }

  // Reset state
  const reset = () => {
    pages.value = []
    selectedPage.value = null
    error.value = null
    lastPostResult.value = null
    permissions.value = null
  }

  // Helper functions for scheduling
  const schedulePost = (date: Date) => {
    return FacebookPostingService.formatScheduleTime(date)
  }

  const createGeoTargeting = (targeting: { countries?: string[]; cities?: Array<{ key: string; name: string }> }) => {
    return FacebookPostingService.createGeoTargeting(targeting)
  }

  // Initialize - load pages and validate permissions if logged in
  const initialize = async () => {
    if (isLoggedIn.value) {
      await Promise.all([
        loadPages(),
        validatePermissions()
      ])
    }
  }

  return {
    // State
    pages: readonly(pages),
    selectedPage: readonly(selectedPage),
    isLoading: readonly(isLoading),
    isPosting: readonly(isPosting),
    error: readonly(error),
    lastPostResult: readonly(lastPostResult),
    permissions: readonly(permissions),

    // Computed
    canPost,
    hasPages,

    // Methods
    loginWithFacebook,
    loadPages,
    selectPage,
    validatePermissions,
    postToFacebook,
    postPhotoToFacebook,
    getPagePosts,
    updatePost,
    deletePost,
    clearError,
    reset,
    initialize,
    
    // Helpers
    schedulePost,
    createGeoTargeting
  }
}
