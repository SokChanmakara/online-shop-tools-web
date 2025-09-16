// plugins/auth.client.js
// Simple auth plugin that just ensures the composable is available
export default defineNuxtPlugin(() => {
  // The composable will handle its own initialization
  console.log('🔐 Auth plugin loaded')
})
