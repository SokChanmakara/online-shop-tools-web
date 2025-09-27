<script setup lang="ts">
import {
  LandingPageAppFooter,
  LandingPageAppHeader,
  LandingPageMainContent,
} from "#components";

// SEO and Meta configuration
useHead({
  title: 'Shoppio - Build Your Online Business | E-commerce Platform',
  meta: [
    { 
      name: 'description', 
      content: 'Start, run, and grow your business with Shopify. Get everything you need for online selling, point of sale, and e-commerce success. Free 14-day trial.' 
    },
    { name: 'keywords', content: 'ecommerce, online store, shopify, sell online, business platform, website builder' },
    { property: 'og:title', content: 'Shopify - Build Your Online Business' },
    { property: 'og:description', content: 'Start, run, and grow your business with Shopify. Free 14-day trial.' },
    { property: 'og:type', content: 'website' },
    { property: 'og:image', content: '/og-image.jpg' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'Shopify - Build Your Online Business' },
    { name: 'twitter:description', content: 'Start, run, and grow your business with Shopify. Free 14-day trial.' },
  ],
  link: [
    { rel: 'canonical', href: 'https://yourdomain.com' },
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": "Shopify",
        "description": "Complete e-commerce platform for building online stores and growing your business",
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "Web",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD",
          "description": "14-day free trial"
        }
      })
    }
  ]
});

definePageMeta({
  layout: "landinglayout",
});
</script>

<template>
  <div class="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 min-h-screen transition-colors duration-300">
    <LandingPageAppHeader />
    <LandingPageMainContent />
    <LandingPageAppFooter />
  </div>
</template>
