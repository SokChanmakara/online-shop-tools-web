// import { ref, computed } from 'vue'
// import FacebookPostingService from '~/service/FacebookPostingService'
// import FacebookAuthService from '~/service/FacebookAuthService'
// import { useAuth } from './useAuth'

// interface FacebookPage {
//   id: string
//   name: string
//   access_token: string
//   category: string
//   tasks?: string[]
//   picture?: {
//     data: {
//       url: string
//     }
//   }
// }

// interface PostData {
//   message: string
//   link?: string
//   published?: boolean
//   scheduled_publish_time?: string
//   targeting?: {
//     countries?: string[]
//     cities?: Array<{ key: string; name: string }>
//   }
// }

// interface PhotoData {
//   url?: string
//   file?: File
//   caption?: string
//   published?: boolean
//   scheduled_publish_time?: string
// }

// export const useFacebookPosting = () => {
//   // State
//   const pages = ref<FacebookPage[]>([])
//   const selectedPage = ref<FacebookPage | null>(null)
//   const isLoading = ref(false)
//   const isPosting = ref(false)
//   const error = ref<string | null>(null)
//   const lastPostResult = ref<any>(null)
//   const permissions = ref<{
//     hasRequiredPermissions: boolean
//     grantedPermissions: string[]
//     missingPermissions: string[]
//   } | null>(null)

//   // Get auth composable
//   const { isLoggedIn, hasFacebookToken, getFacebookToken } = useAuth()

//   // Computed
//   const canPost = computed(() => {
//     return (isLoggedIn.value || hasFacebookToken.value) && 
//            selectedPage.value && 
//            permissions.value?.hasRequiredPermissions && 
//            !isPosting.value
//   })

//   const hasPages = computed(() => pages.value.length > 0)

//   // Get runtime config for Facebook App ID
//   const runtimeConfig = useRuntimeConfig()

//   // Helper to get JWT token
//   const getToken = () => {
//     if (process.client) {
//       return localStorage.getItem('jwt_token')
//     }
//     return null
//   }

//   // Helper to get user access token
//   const getUserAccessToken = async () => {
//     try {
//       // First try to get from Facebook SDK
//       try {
//         return await FacebookPostingService.getCurrentUserAccessToken()
//       } catch (sdkError) {
//         console.warn('Facebook SDK not available, trying stored token...')
        
//         // Fallback to stored Facebook token
//         const storedToken = getFacebookToken()
//         if (storedToken) {
//           console.log('🔑 Using stored Facebook token')
//           return storedToken
//         }
        
//         throw new Error('No Facebook access token available')
//       }
//     } catch (error) {
//       console.warn('Could not get user access token:', error)
//       return null
//     }
//   }

//   // Login with Facebook
//   const loginWithFacebook = async () => {
//     error.value = null
//     isLoading.value = true

//     try {
//       const result = await FacebookPostingService.loginWithFacebook()
//       console.log('✅ Facebook login successful:', result)
      
//       // After successful login, load pages
//       await loadPages()
      
//       return result
//     } catch (err) {
//       error.value = err instanceof Error ? err.message : 'Facebook login failed'
//       console.error('❌ Facebook login failed:', err)
//       throw err
//     } finally {
//       isLoading.value = false
//     }
//   }

//   // Load user's Facebook pages
//   const loadPages = async () => {
//     try {
//       // Try to get Facebook access token from SDK first
//       let facebookAccessToken: string | null = null
      
//       try {
//         facebookAccessToken = await FacebookPostingService.getCurrentUserAccessToken()
//         console.log('🔑 Got Facebook access token from SDK')
//       } catch (sdkError) {
//         console.log('⚠️ Facebook SDK not available, trying stored token...')
        
//         // Try stored Facebook token
//         facebookAccessToken = getFacebookToken()
        
//         if (facebookAccessToken) {
//           console.log('🔑 Using stored Facebook token')
//         } else {
//           // Fallback to backend if JWT token is available
//           const token = getToken()
//           if (token) {
//             try {
//               facebookAccessToken = await FacebookAuthService.isAuthenticated();
//               console.log('🔑 Got Facebook access token from backend')
//             } catch (backendError) {
//               console.log('⚠️ Backend access token fetch failed, user may need to re-authenticate')
//             }
//           }
//         }
//       }
      
//       if (!facebookAccessToken) {
//         throw new Error('No Facebook access token available. Please log in with Facebook.')
//       }
      
//       // Get pages directly from Facebook Graph API
//       const response = await FacebookPostingService.getUserPages(facebookAccessToken)
//       pages.value = response.pages || []
      
//       // Auto-select first page if only one exists
//       if (pages.value.length === 1 && pages.value[0]) {
//         selectedPage.value = pages.value[0]
//       }

//       console.log('📄 Loaded Facebook pages:', pages.value)
//     } catch (err) {
//       error.value = err instanceof Error ? err.message : 'Failed to load pages'
//       console.error('❌ Failed to load pages:', err)
//     } finally {
//       isLoading.value = false
//     }
//   }

//   // Select a page for posting
//   const selectPage = (page: FacebookPage) => {
//     selectedPage.value = page
//     console.log('📄 Selected page:', page.name)
//   }

//   // Validate permissions for the current user
//   const validatePermissions = async () => {
//     if (!isLoggedIn.value && !hasFacebookToken.value) {
//       error.value = 'User not logged in and no Facebook token available'
//       return false
//     }

//     try {
//       // For now, we'll assume permissions are valid if user has any authentication
//       // In a real implementation, you'd want to check this through your backend or Facebook SDK
//       permissions.value = {
//         hasRequiredPermissions: true,
//         grantedPermissions: ['pages_show_list', 'pages_manage_posts'],
//         missingPermissions: []
//       }

//       return true
//     } catch (err) {
//       error.value = err instanceof Error ? err.message : 'Failed to validate permissions'
//       console.error('❌ Failed to validate permissions:', err)
//       return false
//     }
//   }

//   // Post text content to Facebook
//   const postToFacebook = async (postData: PostData) => {
//     if (!canPost.value) {
//       throw new Error('Cannot post: missing requirements')
//     }

//     if (!selectedPage.value) {
//       throw new Error('No page selected')
//     }

//     isPosting.value = true
//     error.value = null

//     try {
//       const result = await FacebookPostingService.postToPage(
//         selectedPage.value.id,
//         selectedPage.value.access_token,
//         postData
//       )

//       lastPostResult.value = result
//       console.log('✅ Successfully posted to Facebook:', result)
      
//       return result
//     } catch (err) {
//       error.value = err instanceof Error ? err.message : 'Failed to post to Facebook'
//       console.error('❌ Failed to post to Facebook:', err)
//       throw err
//     } finally {
//       isPosting.value = false
//     }
//   }

//   // Post photo to Facebook using proper file upload
//   const postPhotoToFacebook = async (file: File, caption: string = '', scheduledTime?: number) => {
//     if (!selectedPage.value) {
//       throw new Error('No page selected')
//     }

//     const userAccessToken = await getUserAccessToken()
//     if (!userAccessToken) {
//       throw new Error('No user access token available')
//     }

//     isPosting.value = true
//     error.value = null

//     try {
//       const pageId = selectedPage.value.id
//       const pageAccessToken = selectedPage.value.access_token
//       const appId = runtimeConfig.public.facebookAppId

//       console.log('📸 Posting photo with proper upload...', { 
//         pageId, 
//         fileName: file.name, 
//         caption,
//         scheduledTime 
//       })

//       // Use the new upload and post method
//       const result = await FacebookPostingService.uploadAndPostPhoto(
//         pageId,
//         pageAccessToken,
//         userAccessToken,
//         appId,
//         file,
//         {
//           caption,
//           scheduled_publish_time: scheduledTime,
//           published: !scheduledTime // Publish immediately if no schedule time
//         }
//       )

//       lastPostResult.value = result
//       console.log('✅ Photo posted successfully:', result)
//       return result

//     } catch (err) {
//       console.error('❌ Photo posting failed:', err)
//       error.value = err instanceof Error ? err.message : 'Failed to post photo'
//       throw err
//     } finally {
//       isPosting.value = false
//     }
//   }

//   // Post video to Facebook using proper file upload
//   const postVideoToFacebook = async (file: File, title: string = '', description: string = '', scheduledTime?: number) => {
//     if (!selectedPage.value) {
//       throw new Error('No page selected')
//     }

//     const userAccessToken = await getUserAccessToken()
//     if (!userAccessToken) {
//       throw new Error('No user access token available')
//     }

//     isPosting.value = true
//     error.value = null

//     try {
//       const pageId = selectedPage.value.id
//       const pageAccessToken = selectedPage.value.access_token
//       const appId = runtimeConfig.public.facebookAppId

//       console.log('🎥 Posting video with proper upload...', { 
//         pageId, 
//         fileName: file.name, 
//         fileSize: file.size,
//         fileType: file.type,
//         title,
//         description,
//         scheduledTime
//       })

//       // Prepare options
//       const options: any = {
//         title,
//         description
//       }

//       // Add scheduling if provided
//       if (scheduledTime) {
//         options.scheduled_publish_time = scheduledTime.toString()
//       }

//       // Use the new upload and post method
//       const result = await FacebookPostingService.uploadAndPostVideo(
//         pageId,
//         pageAccessToken,
//         userAccessToken,
//         appId,
//         file,
//         options
//       )

//       lastPostResult.value = result
//       console.log('✅ Video posted successfully:', result)
//       return result

//     } catch (err) {
//       console.error('❌ Video posting failed:', err)
//       error.value = err instanceof Error ? err.message : 'Failed to post video'
//       throw err
//     } finally {
//       isPosting.value = false
//     }
//   }

//   // Post content with file to Facebook
//   const postWithFile = async (content: string, file: File, scheduledTime?: number) => {
//     const fileType = file.type
    
//     if (fileType.startsWith('image/')) {
//       return await postPhotoToFacebook(file, content, scheduledTime)
//     } else if (fileType.startsWith('video/')) {
//       return await postVideoToFacebook(file, content, content, scheduledTime) // Use content as both title and description
//     } else {
//       throw new Error(`Unsupported file type: ${fileType}`)
//     }
//   }

//   // Legacy photo posting method (kept for compatibility)
//   const postPhotoToFacebookLegacy = async (photoData: PhotoData) => {
//     if (!canPost.value) {
//       throw new Error('Cannot post: missing requirements')
//     }

//     if (!selectedPage.value) {
//       throw new Error('No page selected')
//     }

//     isPosting.value = true
//     error.value = null

//     try {
//       let result

//       if (photoData.file) {
//         // Use the new upload method for files
//         return await postPhotoToFacebook(photoData.file, photoData.caption || '', photoData.scheduled_publish_time ? parseInt(photoData.scheduled_publish_time) : undefined)
//       } else if (photoData.url) {
//         // Post photo by URL (direct method)
//         result = await FacebookPostingService.postPhotoToPage(
//           selectedPage.value.id,
//           selectedPage.value.access_token,
//           {
//             url: photoData.url,
//             caption: photoData.caption,
//             published: photoData.published,
//             scheduled_publish_time: photoData.scheduled_publish_time
//           }
//         )
//       } else {
//         throw new Error('Either file or URL must be provided for photo post')
//       }

//       lastPostResult.value = result
//       console.log('✅ Successfully posted photo to Facebook:', result)
      
//       return result
//     } catch (err) {
//       error.value = err instanceof Error ? err.message : 'Failed to post photo to Facebook'
//       console.error('❌ Failed to post photo to Facebook:', err)
//       throw err
//     } finally {
//       isPosting.value = false
//     }
//   }

//   // Get page posts
//   const getPagePosts = async (limit = 10) => {
//     if (!selectedPage.value) {
//       throw new Error('No page selected')
//     }

//     isLoading.value = true
//     error.value = null

//     try {
//       const result = await FacebookPostingService.getPagePosts(
//         selectedPage.value.id,
//         selectedPage.value.access_token,
//         limit
//       )

//       console.log('📄 Fetched page posts:', result)
//       return result
//     } catch (err) {
//       error.value = err instanceof Error ? err.message : 'Failed to fetch page posts'
//       console.error('❌ Failed to fetch page posts:', err)
//       throw err
//     } finally {
//       isLoading.value = false
//     }
//   }

//   // Update a post
//   const updatePost = async (postId: string, updateData: { message: string }) => {
//     if (!selectedPage.value) {
//       throw new Error('No page selected')
//     }

//     isPosting.value = true
//     error.value = null

//     try {
//       const result = await FacebookPostingService.updatePost(
//         postId,
//         selectedPage.value.access_token,
//         updateData
//       )

//       console.log('✅ Successfully updated Facebook post:', result)
//       return result
//     } catch (err) {
//       error.value = err instanceof Error ? err.message : 'Failed to update post'
//       console.error('❌ Failed to update post:', err)
//       throw err
//     } finally {
//       isPosting.value = false
//     }
//   }

//   // Delete a post
//   const deletePost = async (postId: string) => {
//     if (!selectedPage.value) {
//       throw new Error('No page selected')
//     }

//     isPosting.value = true
//     error.value = null

//     try {
//       const result = await FacebookPostingService.deletePost(
//         postId,
//         selectedPage.value.access_token
//       )

//       console.log('✅ Successfully deleted Facebook post:', result)
//       return result
//     } catch (err) {
//       error.value = err instanceof Error ? err.message : 'Failed to delete post'
//       console.error('❌ Failed to delete post:', err)
//       throw err
//     } finally {
//       isPosting.value = false
//     }
//   }

//   // Clear error
//   const clearError = () => {
//     error.value = null
//   }

//   // Reset state
//   const reset = () => {
//     pages.value = []
//     selectedPage.value = null
//     error.value = null
//     lastPostResult.value = null
//     permissions.value = null
//   }

//   // Helper functions for scheduling
//   const schedulePost = (date: Date) => {
//     return FacebookPostingService.formatScheduleTime(date)
//   }

//   const createGeoTargeting = (targeting: { countries?: string[]; cities?: Array<{ key: string; name: string }> }) => {
//     return FacebookPostingService.createGeoTargeting(targeting)
//   }

//   // Initialize - load pages and validate permissions if logged in
//   const initialize = async () => {
//     if (isLoggedIn.value || hasFacebookToken.value) {
//       await Promise.all([
//         loadPages(),
//         validatePermissions()
//       ])
//     }
//   }

//   return {
//     // State
//     pages: readonly(pages),
//     selectedPage: readonly(selectedPage),
//     isLoading: readonly(isLoading),
//     isPosting: readonly(isPosting),
//     error: readonly(error),
//     lastPostResult: readonly(lastPostResult),
//     permissions: readonly(permissions),

//     // Computed
//     canPost,
//     hasPages,

//     // Methods
//     loginWithFacebook,
//     loadPages,
//     selectPage,
//     validatePermissions,
//     postToFacebook,
//     postPhotoToFacebook,
//     postVideoToFacebook,
//     postWithFile,
//     postPhotoToFacebookLegacy,
//     getPagePosts,
//     updatePost,
//     deletePost,
//     clearError,
//     reset,
//     initialize,
    
//     // Helpers
//     schedulePost,
//     createGeoTargeting,
//     getUserAccessToken
//   }
// }
