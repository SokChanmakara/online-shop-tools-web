// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",  
  devtools: { enabled: true },
  css:["~/assets/css/main.css"],
  modules: [
    "@nuxtjs/tailwindcss",
    "@nuxtjs/google-fonts",
    "@nuxt/icon",
    "@nuxt/image",
  ],
   icon: {
    mode: 'css',
    cssLayer: 'base'
  },
  tailwindcss: { 
    exposeConfig: true,
  },
  googleFonts: {
    families: {
      Poppins: true,
    },
  },
  runtimeConfig: {
    public: {
      w: process.env.FACEBOOK_APP_ID 
    }
  }
});
