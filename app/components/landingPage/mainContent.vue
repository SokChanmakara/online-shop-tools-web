<script setup>
import { ref, onMounted } from 'vue'

// Animation states
const isVisible = ref({
  hero: false,
  features: false,
  testimonials: false,
  cta: false
})

// Intersection Observer for animations
onMounted(() => {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = entry.target.dataset.section
        if (target && isVisible.value.hasOwnProperty(target)) {
          isVisible.value[target] = true
        }
      }
    })
  }, observerOptions)

  // Observe all animated sections
  document.querySelectorAll('[data-section]').forEach(el => {
    observer.observe(el)
  })
})

// Features data
const features = [
  {
    icon: 'M224,48H32A16,16,0,0,0,16,64V192a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V64A16,16,0,0,0,224,48Zm0,16V88H32V64Zm0,128H32V104H224v88Zm-16-24a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h32A8,8,0,0,1,208,168Zm-64,0a8,8,0,0,1-8,8H120a8,8,0,0,1,0-16h16A8,8,0,0,1,144,168Z',
    title: 'Accept payments',
    description: 'Choose from over 100 payment providers to accept credit cards, PayPal, and other popular payment methods with industry-leading security.',
    gradient: 'from-blue-500 to-cyan-500'
  },
  {
    icon: 'M247.42,117l-14-35A15.93,15.93,0,0,0,218.58,72H184V64a8,8,0,0,0-8-8H24A16,16,0,0,0,8,72V184a16,16,0,0,0,16,16H41a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A7.94,7.94,0,0,0,247.42,117ZM184,88h34.58l9.6,24H184ZM24,72H168v64H24ZM72,208a16,16,0,1,1,16-16A16,16,0,0,1,72,208Zm81-24H103a32,32,0,0,0-62,0H24V152H168v12.31A32.11,32.11,0,0,0,153,184Zm31,24a16,16,0,1,1,16-16A16,16,0,0,1,184,208Zm48-24H215a32.06,32.06,0,0,0-31-24V128h48Z',
    title: 'Shipping and fulfillment',
    description: 'Get discounted shipping rates from top carriers, automate fulfillment processes, and manage your orders from a single dashboard.',
    gradient: 'from-green-500 to-emerald-500'
  },
  {
    icon: 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24ZM101.63,168h52.74C149,186.34,140,202.87,128,215.89,116,202.87,107,186.34,101.63,168ZM98,152a145.72,145.72,0,0,1,0-48h60a145.72,145.72,0,0,1,0,48ZM40,128a87.61,87.61,0,0,1,3.33-24H81.79a161.79,161.79,0,0,0,0,48H43.33A87.61,87.61,0,0,1,40,128ZM154.37,88H101.63C107,69.66,116,53.13,128,40.11,140,53.13,149,69.66,154.37,88Zm19.84,16h38.46a88.15,88.15,0,0,1,0,48H174.21a161.79,161.79,0,0,0,0-48Zm32.16-16H170.94a142.39,142.39,0,0,0-20.26-45A88.37,88.37,0,0,1,206.37,88ZM105.32,43A142.39,142.39,0,0,0,85.06,88H49.63A88.37,88.37,0,0,1,105.32,43ZM49.63,168H85.06a142.39,142.39,0,0,0,20.26,45A88.37,88.37,0,0,1,49.63,168Zm101.05,45a142.39,142.39,0,0,0,20.26-45h35.43A88.37,88.37,0,0,1,150.68,213Z',
    title: 'Sell everywhere',
    description: 'Reach customers online and in person with a unified platform that lets you sell on your website, social media, and marketplaces.',
    gradient: 'from-purple-500 to-pink-500'
  }
]

// Success stories data
const successStories = [
  {
    title: 'Start your business',
    description: 'Create your professional online store, connect a custom domain, and start selling with our intuitive tools.',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    alt: 'Modern workspace with laptop and coffee'
  },
  {
    title: 'Run your business',
    description: 'Manage orders efficiently, track inventory in real-time, and analyze sales data with powerful insights.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    alt: 'Dashboard showing business analytics'
  },
  {
    title: 'Grow your business',
    description: 'Reach new customers with built-in marketing tools, automated campaigns, and advanced scaling features.',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    alt: 'Growth chart with upward trend'
  }
]
</script>

<template>
  <main class="flex-grow">
    <!-- Hero Section -->
    <section
      data-section="hero"
      class="relative flex min-h-[80vh] sm:min-h-[90vh] items-center justify-center overflow-hidden"
      role="banner"
    >
      <!-- Background with modern gradient overlay -->
      <div 
        class="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900"
        aria-hidden="true"
      >
        <!-- Animated background pattern -->
        <div class="absolute inset-0 opacity-10">
          <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-primary rounded-full blur-3xl animate-pulse"></div>
          <div class="absolute bottom-1/4 right-1/4 w-64 h-64 bg-cyan-400 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        <!-- High-quality optimized background image -->
        <img
          src="https://images.unsplash.com/photo-1556761175-b413da4baf72?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
          alt="Modern e-commerce workspace"
          class="w-full h-full object-cover opacity-20"
          loading="eager"
          fetchpriority="high"
        />
      </div>

      <!-- Hero Content -->
      <div 
        class="relative container mx-auto px-4 sm:px-6 lg:px-8 text-center z-10"
        :class="{ 
          'animate-fade-in-up': isVisible.hero,
          'opacity-0 translate-y-10': !isVisible.hero 
        }"
      >
        <h1 class="text-4xl sm:text-5xl lg:text-7xl font-black leading-tight tracking-tight text-white mb-6">
          Build your business with
          <span class="bg-gradient-to-r from-primary via-cyan-400 to-primary bg-clip-text text-transparent animate-gradient-x">
            Shopify
          </span>
        </h1>
        
        <p class="text-lg sm:text-xl lg:text-2xl max-w-3xl mx-auto text-slate-200 mb-8 leading-relaxed">
          Whether you're starting an online business or selling in person, get everything you need to 
          <span class="font-semibold text-white">start, run, and grow</span> your business with confidence.
        </p>
        
        <div class="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <NuxtLink
            to="/signup"
            class="group relative inline-flex h-12 sm:h-14 items-center justify-center px-8 sm:px-10 text-base sm:text-lg font-bold text-white bg-gradient-to-r from-primary to-primary/90 rounded-xl transition-all duration-300 hover:from-primary/90 hover:to-primary hover:shadow-2xl hover:shadow-primary/25 transform hover:-translate-y-1"
            aria-label="Start your free 14-day trial"
          >
            Start free trial
            <svg class="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </NuxtLink>
          
          <button
            type="button"
            class="group inline-flex h-12 sm:h-14 items-center justify-center px-6 sm:px-8 text-base sm:text-lg font-semibold text-white border-2 border-white/30 hover:border-white/60 rounded-xl transition-all duration-300 hover:bg-white/10 backdrop-blur-sm"
            aria-label="Watch demo video"
          >
            <svg class="mr-3 w-6 h-6 transition-transform group-hover:scale-110" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            Watch demo
          </button>
        </div>

        <!-- Trust indicators -->
        <div class="mt-12 pt-8 border-t border-white/20">
          <p class="text-sm text-slate-400 mb-4">Trusted by over 1M+ businesses worldwide</p>
          <div class="flex flex-wrap justify-center items-center gap-6 opacity-60">
            <span class="text-2xl font-bold text-white">Tesla</span>
            <span class="text-2xl font-bold text-white">Netflix</span>
            <span class="text-2xl font-bold text-white">Spotify</span>
            <span class="text-2xl font-bold text-white">Airbnb</span>
          </div>
        </div>
      </div>

      <!-- Scroll indicator -->
      <div class="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <svg class="w-6 h-6 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </section>

    <!-- Features Section -->
    <section 
      id="products"
      data-section="features"
      class="py-16 sm:py-24 lg:py-32 bg-white dark:bg-slate-900"
    >
      <div class="container mx-auto px-4 sm:px-6 lg:px-8">
        <div 
          class="max-w-4xl mx-auto text-center mb-16"
          :class="{ 
            'animate-fade-in-up': isVisible.features,
            'opacity-0 translate-y-10': !isVisible.features 
          }"
        >
          <h2 class="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white mb-6">
            One platform with all the 
            <span class="bg-gradient-to-r from-primary to-cyan-500 bg-clip-text text-transparent">
              features you need
            </span>
          </h2>
          <p class="text-lg sm:text-xl text-slate-600 dark:text-slate-400 leading-relaxed">
            From first sale to full scale, Shopify has the comprehensive features to help you 
            start, run, and grow your business successfully.
          </p>
        </div>

        <div class="grid gap-8 md:gap-12 md:grid-cols-3">
          <div
            v-for="(feature, index) in features"
            :key="feature.title"
            class="group relative flex flex-col gap-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300 hover:shadow-xl hover:-translate-y-2"
            :class="{ 
              'animate-fade-in-up': isVisible.features,
              'opacity-0 translate-y-10': !isVisible.features 
            }"
            :style="{ animationDelay: `${index * 200}ms` }"
          >
            <!-- Feature icon with gradient background -->
            <div :class="`w-16 h-16 rounded-xl bg-gradient-to-br ${feature.gradient} p-3 shadow-lg group-hover:shadow-xl transition-shadow duration-300`">
              <svg
                class="w-full h-full text-white"
                fill="currentColor"
                viewBox="0 0 256 256"
              >
                <path :d="feature.icon" />
              </svg>
            </div>
            
            <div>
              <h3 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3">
                {{ feature.title }}
              </h3>
              <p class="text-slate-600 dark:text-slate-400 leading-relaxed">
                {{ feature.description }}
              </p>
            </div>

            <!-- Hover effect overlay -->
            <div class="absolute inset-0 rounded-2xl bg-gradient-to-br from-transparent to-slate-50/50 dark:to-slate-800/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- Success Stories Section -->
    <section 
      id="solutions"
      data-section="testimonials"
      class="py-16 sm:py-24 lg:py-32 bg-slate-50 dark:bg-slate-800/50"
    >
      <div class="container mx-auto px-4 sm:px-6 lg:px-8">
        <div 
          class="max-w-4xl mx-auto text-center mb-16"
          :class="{ 
            'animate-fade-in-up': isVisible.testimonials,
            'opacity-0 translate-y-10': !isVisible.testimonials 
          }"
        >
          <h2 class="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white mb-6">
            Trusted by 
            <span class="bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent">
              1M+ businesses
            </span> worldwide
          </h2>
          <p class="text-lg sm:text-xl text-slate-600 dark:text-slate-400 leading-relaxed">
            Join a thriving community of entrepreneurs who have built successful businesses with our platform.
          </p>
        </div>

        <div class="grid gap-8 lg:gap-12 md:grid-cols-3">
          <div
            v-for="(story, index) in successStories"
            :key="story.title"
            class="group flex flex-col gap-6"
            :class="{ 
              'animate-fade-in-up': isVisible.testimonials,
              'opacity-0 translate-y-10': !isVisible.testimonials 
            }"
            :style="{ animationDelay: `${index * 200}ms` }"
          >
            <div class="relative overflow-hidden rounded-2xl aspect-video shadow-lg group-hover:shadow-2xl transition-shadow duration-300">
              <img
                :src="story.image"
                :alt="story.alt"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                loading="lazy"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            
            <div>
              <h3 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3">
                {{ story.title }}
              </h3>
              <p class="text-slate-600 dark:text-slate-400 leading-relaxed">
                {{ story.description }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section 
      data-section="cta"
      class="py-16 sm:py-24 lg:py-32 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden"
    >
      <!-- Background effects -->
      <div class="absolute inset-0" aria-hidden="true">
        <div class="absolute top-1/2 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse"></div>
        <div class="absolute bottom-1/2 right-1/4 w-64 h-64 bg-cyan-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div 
        class="relative container mx-auto px-4 sm:px-6 lg:px-8 text-center"
        :class="{ 
          'animate-fade-in-up': isVisible.cta,
          'opacity-0 translate-y-10': !isVisible.cta 
        }"
      >
        <h2 class="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-6">
          Start your free trial today
        </h2>
        <p class="text-lg sm:text-xl max-w-2xl mx-auto text-slate-300 mb-10 leading-relaxed">
          No credit card required. 14-day free trial with full access to all features.
        </p>
        
        <div class="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <NuxtLink
            to="/signup"
            class="group relative inline-flex h-14 sm:h-16 items-center justify-center px-10 sm:px-12 text-lg font-bold text-slate-900 bg-white rounded-xl transition-all duration-300 hover:bg-slate-100 hover:shadow-2xl transform hover:-translate-y-1"
          >
            Start free trial
            <svg class="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </NuxtLink>
          
          <a
            href="#pricing"
            class="inline-flex h-14 sm:h-16 items-center justify-center px-8 sm:px-10 text-lg font-semibold text-white border-2 border-white/30 hover:border-white/60 rounded-xl transition-all duration-300 hover:bg-white/10 backdrop-blur-sm"
          >
            View pricing
          </a>
        </div>

        <!-- Additional trust signals -->
        <div class="mt-12 flex flex-wrap justify-center items-center gap-8 text-sm text-slate-400">
          <div class="flex items-center gap-2">
            <svg class="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
            </svg>
            No setup fees
          </div>
          <div class="flex items-center gap-2">
            <svg class="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
            </svg>
            Cancel anytime
          </div>
          <div class="flex items-center gap-2">
            <svg class="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
            </svg>
            24/7 support
          </div>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes gradient-x {
  0%, 100% {
    background-size: 200% 200%;
    background-position: left center;
  }
  50% {
    background-size: 200% 200%;
    background-position: right center;
  }
}

.animate-fade-in-up {
  animation: fade-in-up 0.8s ease-out forwards;
}

.animate-gradient-x {
  animation: gradient-x 4s ease infinite;
}

/* Smooth transitions */
* {
  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}
</style>
