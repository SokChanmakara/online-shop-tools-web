<script setup>
import { ref, onMounted } from 'vue'

const year = new Date().getFullYear()

// Newsletter form state
const emailInput = ref('')
const isSubscribing = ref(false)
const subscriptionMessage = ref('')

// Newsletter subscription
const handleNewsletterSubmit = async () => {
  if (!emailInput.value || isSubscribing.value) return
  
  isSubscribing.value = true
  
  // Simulate API call
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    subscriptionMessage.value = 'Thank you for subscribing!'
    emailInput.value = ''
  } catch (error) {
    subscriptionMessage.value = 'Something went wrong. Please try again.'
  } finally {
    isSubscribing.value = false
    setTimeout(() => {
      subscriptionMessage.value = ''
    }, 3000)
  }
}

// Footer navigation data
const footerLinks = {
  products: [
    { name: 'Website Builder', href: '/builder' },
    { name: 'Online Store', href: '/store' },
    { name: 'Point of Sale', href: '/pos' },
    { name: 'Themes', href: '/themes' },
    { name: 'Apps & Integrations', href: '/apps' }
  ],
  solutions: [
    { name: 'For Small Business', href: '/small-business' },
    { name: 'For Enterprise', href: '/enterprise' },
    { name: 'For Developers', href: '/developers' },
    { name: 'Migration Services', href: '/migration' }
  ],
  resources: [
    { name: 'Blog', href: '/blog' },
    { name: 'Documentation', href: '/docs' },
    { name: 'Help Center', href: '/help' },
    { name: 'Community Forum', href: '/community' },
    { name: 'Webinars', href: '/webinars' }
  ],
  company: [
    { name: 'About Us', href: '/about' },
    { name: 'Careers', href: '/careers' },
    { name: 'Press', href: '/press' },
    { name: 'Partnerships', href: '/partners' },
    { name: 'Contact', href: '/contact' }
  ]
}

// Social media links
const socialLinks = [
  {
    name: 'Twitter',
    href: 'https://twitter.com/shopify',
    icon: 'M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z'
  },
  {
    name: 'Facebook',
    href: 'https://facebook.com/shopify',
    icon: 'M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z'
  },
  {
    name: 'LinkedIn',
    href: 'https://linkedin.com/company/shopify',
    icon: 'M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z M4 6a2 2 0 100-4 2 2 0 000 4z'
  },
  {
    name: 'Instagram',
    href: 'https://instagram.com/shopify',
    icon: 'M7 1C3.5 1 1 3.5 1 7s2.5 6 6 6 6-2.5 6-6-2.5-6-6-6zM7 11C4.2 11 2 8.8 2 6s2.2-5 5-5 5 2.2 5 5-2.2 5-5 5z M7 3a3 3 0 103 3 3 3 0 00-3-3z M10.5 2.5a.5.5 0 11.5.5.5.5 0 01-.5-.5z'
  },
  {
    name: 'YouTube',
    href: 'https://youtube.com/shopify',
    icon: 'M22.54 6.42a2.78 2.78 0 00-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 00-1.94 2A29 29 0 001 11.75a29 29 0 00.46 5.33A2.78 2.78 0 003.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 001.94-2 29 29 0 00.46-5.25 29 29 0 00-.46-5.33z M9.75 15.02l5.75-3.27-5.75-3.27v6.54z'
  }
]
</script>

<template>
  <footer class="bg-slate-900 text-slate-300 border-t border-slate-800">
    <!-- Main Footer Content -->
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 lg:gap-12">
        
        <!-- Brand & Newsletter Section -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Brand -->
          <div class="flex items-center gap-3">
            <div class="text-primary h-8 w-8">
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
            <h3 class="text-2xl font-bold text-white">Shopify</h3>
          </div>
          
          <p class="text-slate-400 leading-relaxed max-w-md">
            Empowering businesses worldwide with comprehensive e-commerce solutions. 
            Build, grow, and scale your online presence with confidence.
          </p>

          <!-- Newsletter Signup -->
          <div class="space-y-4">
            <h4 class="text-lg font-semibold text-white">Stay Updated</h4>
            <p class="text-sm text-slate-400">
              Get the latest updates, tips, and insights delivered to your inbox.
            </p>
            
            <form @submit.prevent="handleNewsletterSubmit" class="space-y-3">
              <div class="flex flex-col sm:flex-row gap-3">
                <input
                  v-model="emailInput"
                  type="email"
                  placeholder="Enter your email"
                  required
                  class="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                />
                <button
                  type="submit"
                  :disabled="isSubscribing"
                  class="px-6 py-3 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-lg"
                >
                  {{ isSubscribing ? 'Subscribing...' : 'Subscribe' }}
                </button>
              </div>
              
              <Transition
                enter-active-class="transition-all duration-300 ease-out"
                enter-from-class="opacity-0 transform scale-95"
                enter-to-class="opacity-100 transform scale-100"
                leave-active-class="transition-all duration-200 ease-in"
                leave-from-class="opacity-100 transform scale-100"
                leave-to-class="opacity-0 transform scale-95"
              >
                <p 
                  v-if="subscriptionMessage" 
                  class="text-sm"
                  :class="subscriptionMessage.includes('Thank you') ? 'text-green-400' : 'text-red-400'"
                >
                  {{ subscriptionMessage }}
                </p>
              </Transition>
            </form>
          </div>
        </div>

        <!-- Navigation Columns -->
        <div class="space-y-6">
          <h4 class="text-lg font-semibold text-white">Products</h4>
          <nav>
            <ul class="space-y-3">
              <li v-for="link in footerLinks.products" :key="link.name">
                <NuxtLink 
                  :to="link.href"
                  class="text-slate-400 hover:text-white transition-colors duration-200 text-sm"
                >
                  {{ link.name }}
                </NuxtLink>
              </li>
            </ul>
          </nav>
        </div>

        <div class="space-y-6">
          <h4 class="text-lg font-semibold text-white">Solutions</h4>
          <nav>
            <ul class="space-y-3">
              <li v-for="link in footerLinks.solutions" :key="link.name">
                <NuxtLink 
                  :to="link.href"
                  class="text-slate-400 hover:text-white transition-colors duration-200 text-sm"
                >
                  {{ link.name }}
                </NuxtLink>
              </li>
            </ul>
          </nav>
        </div>

        <div class="space-y-6">
          <h4 class="text-lg font-semibold text-white">Resources</h4>
          <nav>
            <ul class="space-y-3">
              <li v-for="link in footerLinks.resources" :key="link.name">
                <NuxtLink 
                  :to="link.href"
                  class="text-slate-400 hover:text-white transition-colors duration-200 text-sm"
                >
                  {{ link.name }}
                </NuxtLink>
              </li>
            </ul>
          </nav>
        </div>

        <div class="space-y-6">
          <h4 class="text-lg font-semibold text-white">Company</h4>
          <nav>
            <ul class="space-y-3">
              <li v-for="link in footerLinks.company" :key="link.name">
                <NuxtLink 
                  :to="link.href"
                  class="text-slate-400 hover:text-white transition-colors duration-200 text-sm"
                >
                  {{ link.name }}
                </NuxtLink>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </div>

    <!-- Bottom Bar -->
    <div class="border-t border-slate-800">
      <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="flex flex-col md:flex-row justify-between items-center gap-6">
          
          <!-- Copyright -->
          <div class="flex flex-col md:flex-row items-center gap-4 text-sm text-slate-400">
            <p>© {{ year }} Shopify Inc. All rights reserved.</p>
            <div class="hidden md:block w-px h-4 bg-slate-700"></div>
            <nav class="flex gap-6">
              <NuxtLink to="/privacy" class="hover:text-white transition-colors duration-200">
                Privacy Policy
              </NuxtLink>
              <NuxtLink to="/terms" class="hover:text-white transition-colors duration-200">
                Terms of Service
              </NuxtLink>
              <NuxtLink to="/cookies" class="hover:text-white transition-colors duration-200">
                Cookie Policy
              </NuxtLink>
            </nav>
          </div>

          <!-- Social Links -->
          <div class="flex items-center gap-4">
            <span class="text-sm text-slate-400 hidden sm:block">Follow us:</span>
            <div class="flex gap-3">
              <a
                v-for="social in socialLinks"
                :key="social.name"
                :href="social.href"
                target="_blank"
                rel="noopener noreferrer"
                class="w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-all duration-200 transform hover:-translate-y-0.5"
                :aria-label="`Follow us on ${social.name}`"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="social.icon" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <!-- Additional Trust Indicators -->
        <div class="mt-8 pt-6 border-t border-slate-800 text-center">
          <div class="flex flex-wrap justify-center items-center gap-8 text-xs text-slate-500">
            <div class="flex items-center gap-2">
              <svg class="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
              </svg>
              SSL Secured
            </div>
            <div class="flex items-center gap-2">
              <svg class="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              GDPR Compliant
            </div>
            <div class="flex items-center gap-2">
              <svg class="w-4 h-4 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z" clip-rule="evenodd" />
              </svg>
              ISO 27001 Certified
            </div>
            <div class="flex items-center gap-2">
              <svg class="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              99.9% Uptime
            </div>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
/* Enhanced transitions for smooth interactions */
* {
  transition-property: color, background-color, border-color, transform, opacity, box-shadow;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 200ms;
}

/* Custom focus styles for accessibility */
input:focus,
button:focus,
a:focus {
  outline: 2px solid rgb(var(--primary));
  outline-offset: 2px;
}
</style>
