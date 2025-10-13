import basicSsl from "@vitejs/plugin-basic-ssl";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  vite: {
    plugins: process.env.NODE_ENV === "production" ? [] : [basicSsl()],
  },
  devServer: {
    https: false, // Disable HTTPS for Docker development
    host: "0.0.0.0", // Allow external connections in Docker
    port: 8080,
  },
  tailwindcss: {
    exposeConfig: true,
  },
  css: ["~/assets/css/main.css"],
  modules: [
    "@nuxtjs/tailwindcss",
    "@nuxtjs/google-fonts",
    "@nuxt/icon",
    "@nuxt/image",
    "@pinia/nuxt",
  ],
  googleFonts: {
    families: {
      Inter: [400, 500, 600, 700],
      Roboto: [300, 400, 500, 700],
    },
  },
  runtimeConfig: {
    backendHost: "",
    public: {
      backendUrl: process.env.BACKEND_URL || "http://localhost:3000",
      facebookAppId: process.env.FACEBOOK_APP_ID || "",
      facebookRedirectUri: process.env.FACEBOOK_REDIRECT_URI || "",
      facebookGraphVersion: process.env.FACEBOOK_GRAPH_VERSION || "v23.0",
    },
  },
  // Fix SSR issues
  ssr: true,
  experimental: {
    payloadExtraction: false,
  },
  // Improve hydration stability
  nitro: {
    experimental: {
      wasm: true,
    },
    routeRules: {
      "/dashboard/**": { prerender: false },
      "/profile/**": { ssr: false }, // Client-side only for profile pages
    },
  },
  // Fix router issues
  router: {
    options: {
      strict: false,
    },
  },
  // Add app configuration for hydration
  app: {
    head: {
      viewport: "width=device-width, initial-scale=1",
    },
  },
});