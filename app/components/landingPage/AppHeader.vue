<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

// Mobile menu state
const isMobileMenuOpen = ref(false)
const isScrolled = ref(false)

// Toggle mobile menu
const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

// Handle scroll effect
const handleScroll = () => {
  isScrolled.value = window.scrollY > 10
}

// Close mobile menu when clicking outside
const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
}

// Handle escape key for mobile menu
const handleKeyDown = (e) => {
  if (e.key === 'Escape') {
    isMobileMenuOpen.value = false
  }
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  document.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  document.removeEventListener('keydown', handleKeyDown)
})

// Navigation items
const navItems = [
  { name: 'Products', href: '#products' },
  { name: 'Solutions', href: '#solutions' },
  { name: 'Resources', href: '#resources' },
  { name: 'Pricing', href: '#pricing' }
]
</script>

<template>
  <div class="relative">
    <header 
      :class="[
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        isScrolled 
          ? 'bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-lg border-b border-slate-200/50 dark:border-slate-800/50' 
          : 'bg-transparent'
      ]"
    >
      <div class="container mx-auto flex h-16 sm:h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
        <!-- Logo -->
        <div class="flex items-center gap-3 sm:gap-4">
          <div 
            class="text-primary h-8 w-8 sm:h-10 sm:w-10 transition-transform hover:scale-110"
            aria-label="Shopify Logo"
          >
            <svg
              fill="none"
              viewBox="0 0 48 48"
              xmlns="http://www.w3.org/2000/svg"
              class="w-full h-full"
            >
              <g clip-path="url(#clip0_6_319)">
                <path
                  d="M8.57829 8.57829C5.52816 11.6284 3.451 15.5145 2.60947 19.7452C1.76794 23.9758 2.19984 28.361 3.85056 32.3462C5.50128 36.3314 8.29667 39.7376 11.8832 42.134C15.4698 44.5305 19.6865 45.8096 24 45.8096C28.3135 45.8096 32.5302 44.5305 36.1168 42.134C39.7033 39.7375 42.4987 36.3314 44.1494 32.3462C45.8002 28.361 46.2321 23.9758 45.3905 19.7452C44.549 15.5145 42.4718 11.6284 39.4217 8.57829L24 24L8.57829 8.57829Z"
                  fill="currentColor"
                />
              </g>
              <defs>
                <clipPath id="clip0_6_319">
                  <rect fill="white" height="48" width="48" />
                </clipPath>
              </defs>
            </svg>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Shopify
          </h1>
        </div>

        <!-- Desktop Navigation -->
        <nav class="hidden lg:flex items-center gap-6 xl:gap-8" role="navigation">
          <a
            v-for="item in navItems"
            :key="item.name"
            :href="item.href"
            class="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-primary dark:hover:text-primary transition-colors duration-200 relative group"
            :aria-label="`Navigate to ${item.name}`"
          >
            {{ item.name }}
            <span class="absolute inset-x-0 -bottom-1 h-0.5 bg-primary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-200"></span>
          </a>
        </nav>

        <!-- Desktop CTA Buttons -->
        <div class="hidden sm:flex items-center gap-3 lg:gap-4">
          <NuxtLink
            to="/login"
            class="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-primary transition-colors duration-200"
          >
            Log in
          </NuxtLink>
          <NuxtLink
            to="/signup"
            class="flex h-10 items-center justify-center rounded-lg bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary px-4 lg:px-6 text-sm font-semibold text-white transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Start free trial
          </NuxtLink>
        </div>

        <!-- Mobile Menu Button -->
        <button
          @click="toggleMobileMenu"
          class="lg:hidden flex items-center justify-center w-10 h-10 rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200"
          :aria-expanded="isMobileMenuOpen"
          aria-label="Toggle navigation menu"
        >
          <svg
            v-if="!isMobileMenuOpen"
            class="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <svg
            v-else
            class="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Mobile Menu -->
      <Transition
        enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 transform scale-95"
        enter-to-class="opacity-100 transform scale-100"
        leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 transform scale-100"
        leave-to-class="opacity-0 transform scale-95"
      >
        <div
          v-if="isMobileMenuOpen"
          class="lg:hidden absolute top-full left-0 right-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-lg"
          @click="closeMobileMenu"
        >
          <nav class="container mx-auto px-4 py-4 space-y-2" role="navigation">
            <a
              v-for="item in navItems"
              :key="item.name"
              :href="item.href"
              class="block px-3 py-2 text-base font-medium text-slate-700 dark:text-slate-300 hover:text-primary hover:bg-slate-50 dark:hover:bg-slate-800 rounded-md transition-all duration-200"
              @click="closeMobileMenu"
            >
              {{ item.name }}
            </a>
            <div class="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
              <NuxtLink
                to="/login"
                class="block px-3 py-2 text-base font-medium text-slate-700 dark:text-slate-300 hover:text-primary hover:bg-slate-50 dark:hover:bg-slate-800 rounded-md transition-all duration-200"
                @click="closeMobileMenu"
              >
                Log in
              </NuxtLink>
              <NuxtLink
                to="/signup"
                class="block mx-3 py-3 text-center text-base font-semibold text-white bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary rounded-lg transition-all duration-200"
                @click="closeMobileMenu"
              >
                Start free trial
              </NuxtLink>
            </div>
          </nav>
        </div>
      </Transition>
    </header>

    <!-- Spacer to account for fixed header -->
    <div class="h-16 sm:h-20"></div>
  </div>
</template>
