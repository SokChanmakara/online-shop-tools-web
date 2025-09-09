<script setup>
// @ts-nocheck
import { ref } from "vue";
import { useAuth } from "../composables/useAuth";

const { user, isLoggedIn, loginWithFacebook, logout } = useAuth();

// Form data
const email = ref("");
const password = ref("");
const errorMessage = ref("");

// Initialize auth on mount
onMounted(() => {
  const { initializeAuth } = useAuth();
  initializeAuth();
});

const handleLoginSuccess = (facebookUser, token) => {
  loginWithFacebook(facebookUser, token);
  errorMessage.value = "";
};

const handleLoginError = (error) => {
  errorMessage.value = error;
};

const handleEmailLogin = () => {
  // Placeholder for email/password login
  errorMessage.value = "Email/password login not implemented yet";
};

const handleLogout = () => {
  logout();
  errorMessage.value = "";
};

const navigateToDashboard = () => {
  navigateTo("/dashboard");
};

// Set page meta
useHead({
  title: 'Shoppio',
  meta: [
    { name: 'description', content: 'Online Shop Tool for sellers' }
  ]
})
</script>
<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8"
  >
    <div class="max-w-md w-full space-y-8">
      <div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Sign in to your account
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Welcome back! Please sign in to continue.
        </p>
      </div>

      <div class="mt-8 space-y-6" v-if="!isLoggedIn">
        <div class="space-y-4">
          <!-- Facebook Login Button -->
          <AuthFacebookLogin
            @login-success="handleLoginSuccess"
            @login-error="handleLoginError"
            button-text="Continue with Facebook"
            class="flex justify-center"
          />

          <!-- Divider -->
          <div class="relative">
            <div class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-gray-300" />
            </div>
            <div class="relative flex justify-center text-sm">
              <span class="px-2 bg-gray-50 text-gray-500"
                >Or continue with</span
              >
            </div>
          </div>

          <!-- Email/Password Form (placeholder) -->
          <form class="space-y-4" @submit.prevent="handleEmailLogin">
            <div>
              <label for="email" class="sr-only">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autocomplete="email"
                required
                class="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Email address"
                v-model="email"
              />
            </div>
            <div>
              <label for="password" class="sr-only">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autocomplete="current-password"
                required
                class="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Password"
                v-model="password"
              />
            </div>

            <button
              type="submit"
              class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Sign in
            </button>
          </form>
        </div>
      </div>

      <!-- Logged in state -->
      <div v-else class="text-center space-y-4">
        <div class="flex items-center justify-center space-x-4">
          <img
            v-if="user?.picture"
            :src="user.picture"
            :alt="user.name"
            class="w-16 h-16 rounded-full"
          />
          <div class="text-left">
            <h3 class="text-lg font-medium text-gray-900">Welcome back!</h3>
            <p class="text-sm text-gray-600">{{ user?.name }}</p>
            <p class="text-xs text-gray-500">{{ user?.email }}</p>
          </div>
        </div>

        <div class="space-y-2">
          <button
            @click="navigateToDashboard"
            class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Go to Dashboard
          </button>

          <button
            @click="handleLogout"
            class="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Sign out
          </button>
        </div>
      </div>

      <!-- Error message -->
      <div
        v-if="errorMessage"
        class="bg-red-50 border border-red-200 rounded-md p-4"
      >
        <div class="flex">
          <Icon name="mdi:alert-circle" class="w-5 h-5 text-red-400" />
          <div class="ml-3">
            <p class="text-sm text-red-800">{{ errorMessage }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
