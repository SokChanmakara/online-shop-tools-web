<template>
  <div class="flex min-h-screen">
    <!-- Mobile Header -->
    <div
      class="lg:hidden fixed top-0 left-0 right-0 bg-secondary z-40 shadow-md"
    >
      <div class="flex items-center justify-between p-4">
        <div class="flex items-center gap-3">
          <img
            src="https://i.pinimg.com/736x/6f/32/17/6f3217d9e1c4cfc489ae389f513fdebf.jpg"
            alt="profile"
            class="w-8 h-8 rounded-md"
          />
          <div class="text-light font-medium">SUPER TOOL</div>
        </div>
        
        <!-- Auth Section -->
        <div class="flex items-center space-x-2">
          <ClientOnly>
            <template v-if="isLoggedIn && user">
              <img
                v-if="user.picture"
                :src="user.picture"
                :alt="user.name"
                class="w-8 h-8 rounded-full"
              />
              <button
                @click="handleLogout"
                class="text-light hover:text-gray-300 text-sm"
              >
                Logout
              </button>
            </template>
            <template v-else>
              <NuxtLink
                to="/login"
                class="text-light hover:text-gray-300 text-sm"
              >
                Login
              </NuxtLink>
            </template>
            <template #fallback>
              <!-- Auth skeleton for SSR -->
              <div class="w-16 h-8 bg-gray-300 rounded animate-pulse"></div>
            </template>
          </ClientOnly>
        </div>
      </div>
    </div>

    <ClientOnly>
      <AppSidebar />
      <template #fallback>
        <!-- Sidebar skeleton for SSR -->
        <div class="w-64 bg-secondary min-h-screen hidden lg:block">
          <div class="p-4">
            <div class="h-8 bg-gray-300 rounded animate-pulse"></div>
          </div>
        </div>
      </template>
    </ClientOnly>
    
    <main class="flex-1 p-6 bg-gray-50 pb-20 lg:pb-6 pt-20 lg:pt-6">
      <slot />
    </main>
  </div>
</template>

<script setup>
import { AppSidebar } from '#components'

// Safe auth handling to prevent SSR issues
let authState

try {
  authState = useAuth()
} catch (error) {
  console.error('Failed to initialize auth in layout:', error)
  // Provide safe fallback
  authState = {
    user: ref(null),
    isLoggedIn: ref(false),
    logout: async () => {}
  }
}

const { user, isLoggedIn, logout } = authState

const handleLogout = async () => {
  try {
    await logout()
    await navigateTo('/landing/HomePage')
  } catch (error) {
    console.error('Logout failed:', error)
  }
}
</script>
