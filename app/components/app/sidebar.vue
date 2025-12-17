<template>
  <!-- Mobile Menu Button -->
  <button 
    @click="toggleMobileMenu"
    class="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-secondary text-white"
  >
    <Icon name="heroicons:bars-3" class="w-6 h-6" />
  </button>

  <!-- Mobile Overlay -->
  <div 
    v-if="showMobileMenu"
    @click="toggleMobileMenu"
    class="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
  ></div>

  <!-- Sidebar -->
  <aside 
    class="fixed lg:static inset-y-0 left-0 z-40 w-64 bg-secondary transform transition-transform duration-300 ease-in-out"
    :class="[
      showMobileMenu ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
    ]"
  >
    <nav class="flex flex-col w-full justify-between p-4 h-full">
      <div>
        <NuxtLink to="/" @click="showMobileMenu = false"> 
          <div class="flex justify-around p-5 mb-10">
            <!-- <div>
              <Icon name="line-md:bluesky" class="w-14 h-14 text-blue-400" />
            </div> -->
            <h1 class="text-light text-4xl self-center font-Poppins">SHOPPIO</h1>
          </div>
        </NuxtLink>

        <div class="space-y-2">
          <template v-for="item in navigationItems" :key="item.path">
            <div
              v-if="item.disabled"
              class="flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 gap-2 text-gray-400 cursor-not-allowed opacity-50"
            >
              <Icon :name="item.icon" class="w-5 h-5 mr-3" />
              {{ item.name }}
            </div>
            <NuxtLink
              v-else
              :to="item.path"
              @click="showMobileMenu = false"
              class="flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 gap-2"
              :class="[
                isCurrentRoute(item.path)
                  ? 'bg-blue-50 border-l-4 text-gray-900'
                  : 'text-white hover:bg-gray-50 hover:text-gray-900'
              ]"
            >
              <Icon :name="item.icon" class="w-5 h-5 mr-3" />
              {{ item.name }}
            </NuxtLink>
          </template>
        </div>
      </div>

      <!-- Settings with Logout -->
      <div class="relative">
        <button
          @click="toggleLogoutMenu"
          class="flex items-center w-full px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200"
          :class="[
            isCurrentRoute('/setting')
              ? 'bg-blue-50 text-gray-900'
              : 'text-white hover:bg-gray-50 hover:text-gray-900'
          ]"
        >
          <Icon name="heroicons:cog-6-tooth" class="w-5 h-5 mr-3" />
          Settings
          <Icon 
            name="heroicons:chevron-up" 
            class="w-4 h-4 ml-auto transition-transform duration-200"
            :class="{ 'rotate-180': !showLogoutMenu }"
          />
        </button>

        <!-- Logout Dropdown -->
        <div 
          v-if="showLogoutMenu"
          class="absolute bottom-full left-0 w-full mb-2 bg-white rounded-lg shadow-lg border"
        >
          <NuxtLink 
            to="/profile/profile_page"
            @click="showMobileMenu = false; showLogoutMenu = false"
            class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-t-lg"
          >
            Profile
          </NuxtLink>
          <button
            @click="handleLogout"
            class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-lg"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  </aside>

  <!-- Content Spacer for Desktop -->
  <div class="hidden lg:block w-auto"></div>
</template>

<script setup>
import { ref } from 'vue'

const showMobileMenu = ref(false)
const showLogoutMenu = ref(false)

const navigationItems = [
  {
    name: 'Dashboard',
    path: '/',
    icon: 'majesticons:dashboard-line'
  },
  {
    name: 'Messages & Comments',
    path: '/contentSummary/chat_summary',
    icon: 'majesticons:analytics'
  },
  {
    name: 'Create Post',
    path: '/media/create_post',
    icon: 'heroicons:document-text'
  },
  {
    name: 'Accounting',
    path: '/accounting/accounting_page',
    icon: 'heroicons:chart-bar',
    disabled: true
  },
  {
    name: 'Delivery',
    path: '/delivery/delivery_page',
    icon: 'heroicons:truck',
    disabled: true
  },
  {
    name: 'Contact Supplier',
    path: '//delivery_page',
    icon: 'heroicons:phone',
    disabled: true
  }
]

const toggleMobileMenu = () => {
  showMobileMenu.value = !showMobileMenu.value
}

const toggleLogoutMenu = () => {
  showLogoutMenu.value = !showLogoutMenu.value
}

// Safe initialization with error handling
let authComposable
let routeComposable

try {
  authComposable = useAuth()
  routeComposable = useRoute()
} catch (error) {
  console.error('Failed to initialize composables in sidebar:', error)
  // Provide fallback values
  authComposable = {
    logout: async () => console.warn('Logout not available'),
    user: ref(null),
    isLoggedIn: ref(false)
  }
  routeComposable = { path: '/' }
}

const { logout, user, isLoggedIn } = authComposable
const route = routeComposable

const handleLogout = async () => {
  try {
    await logout()
    console.log('Logging out...')
    await navigateTo('/landing/HomePage')
  } catch (error) {
    console.error('Logout failed:', error)
  }
}

const isCurrentRoute = (path) => {
  try {
    return route.path === path
  } catch {
    return false
  }
}
</script>
