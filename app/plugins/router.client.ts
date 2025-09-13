export default defineNuxtPlugin(() => {
  const router = useRouter()
  
  // Ensure router is ready before setting up guards
  if (!router) {
    console.warn('Router not available in plugin')
    return
  }

  // Wait for router to be ready
  router.isReady().then(() => {
    console.log('✅ Router is ready')
  }).catch((error) => {
    console.error('❌ Router ready error:', error)
  })
})
