<template>
  <ClientOnly>
    <div class="w-full max-w-7xl mx-auto ">
      <div v-if="loading" class="flex justify-center items-center h-32">
        <div
          class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"
        ></div>
        <span class="ml-3 text-gray-600">Loading profile...</span>
      </div>

      <div
        v-else-if="error"
        class="bg-red-50 border border-red-200 rounded-lg p-4"
      >
        <div class="flex">
          <Icon name="mdi:alert-circle" class="w-5 h-5 text-red-400 mt-0.5" />
          <div class="ml-3">
            <h3 class="text-sm font-medium text-red-800">Error</h3>
            <p class="text-sm text-red-700 mt-1">{{ error }}</p>
            <button
              @click="loadProfile"
              class="mt-2 text-sm bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>

      <div v-else-if="profile" class="space-y-6">
      <!-- Profile Card -->
      <div
        class="w-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
      >
        <!-- Header with Blue Background -->
        <div class="h-20 bg-gradient-to-r from-blue-400 to-blue-600"></div>

        <!-- Profile Content -->
        <div class="px-6 pb-6">
          <div class="flex flex-col sm:flex-row sm:items-center sm:space-x-6">
            <!-- Profile Picture -->
            <div class="relative -mt-12 mb-4 sm:mb-0">
              <img
                v-if="profile.picture"
                :src="profile.picture.data.url"
                :alt="profile.name"
                class="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover"
              />
              <div
                v-else
                class="w-24 h-24 rounded-full border-4 border-white shadow-lg bg-gray-300 flex items-center justify-center"
              >
                <Icon name="mdi:account" class="w-12 h-12 text-gray-500" />
              </div>
            </div>

            <!-- User Information -->
            <div class="flex-1">
              <h1 class="text-2xl font-bold text-gray-900 mb-2">
                {{ profile.name || "No name available" }}
              </h1>

              <div class="space-y-2">
                <div
                  v-if="profile.email"
                  class="flex items-center text-gray-600"
                >
                  <Icon name="mdi:email" class="w-4 h-4 mr-2" />
                  <span>{{ profile.email }}</span>
                </div>
                <div v-else class="flex items-center text-gray-400">
                  <Icon name="mdi:email-off" class="w-4 h-4 mr-2" />
                  <span>Email not available</span>
                </div>
              </div>
            </div>

            <!-- Refresh Button -->
            <div class="mt-4 sm:mt-0">
              <!-- <button
                @click="refreshProfile"
                :disabled="loading"
                class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
              >
                <Icon name="mdi:refresh" class="w-4 h-4 mr-2" />
                Refresh
              </button> -->
              <!-- Sign Out -->
              <ClientOnly>
                <LoginLogoutButton />
                <template #fallback>
                  <div class="h-8 w-20 bg-gray-300 rounded animate-pulse"></div>
                </template>
              </ClientOnly>
            </div>
          </div>
        </div>
      </div>

      <!-- Database Information (if available) -->
      <div
        v-if="profile.dbUser"
        class="w-full bg-gray-50 rounded-xl border border-gray-200 p-6"
      >
        <h2 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Icon name="mdi:database" class="w-5 h-5 mr-2 text-gray-500" />
          Account Information
        </h2>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div class="flex ">
            <span class="text-gray-600">Facebook ID:</span>
            <span class="font-medium ml-3">{{ profile.dbUser.facebookId }}</span>
          </div>

          <!-- <div class="flex justify-between">
            <span class="text-gray-600">Status:</span>
            <span class="font-medium" :class="profile.dbUser.isActive ? 'text-green-600' : 'text-red-600'">
              {{ profile.dbUser.isActive ? 'Active' : 'Inactive' }}
            </span>
          </div> -->

          <!-- <div v-if="profile.dbUser.createdAt" class="flex justify-between">
            <span class="text-gray-600">Member Since:</span>
            <span class="font-medium">{{ formatDate(profile.dbUser.createdAt) }}</span>
          </div> -->

          <div v-if="profile.dbUser.lastLoginAt" class="flex">
            <span class="text-gray-600">Last Login:</span>
            <span class="font-medium ml-3">{{
              formatDate(profile.dbUser.lastLoginAt)
            }}</span>
          </div>
        </div>
      </div>

      <!-- Raw Data (Debug) -->
      <details
        v-if="showDebug"
        class="bg-gray-50 rounded-xl border border-gray-200 p-6"
      >
        <summary class="cursor-pointer font-medium text-gray-900 mb-4">
          🔍 Raw Profile Data (Debug)
        </summary>
        <pre class="text-xs text-gray-700 overflow-auto">{{
          JSON.stringify(profile, null, 2)
        }}</pre>
      </details>
    </div>

    <!-- No Profile Data -->
    <div v-else class="text-center py-8">
      <Icon
        name="mdi:account-off"
        class="w-16 h-16 text-gray-400 mx-auto mb-4"
      />
      <p class="text-gray-600">No profile data available</p>
      <button
        @click="loadProfile"
        class="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
      >
        Load Profile
      </button>
    </div>
  </div>
  
  <template #fallback>
    <!-- Loading placeholder for SSR -->
    <div class="w-full max-w-7xl mx-auto">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div class="animate-pulse">
          <div class="h-6 bg-gray-300 rounded w-1/4 mb-4"></div>
          <div class="h-4 bg-gray-300 rounded w-1/2 mb-2"></div>
          <div class="h-4 bg-gray-300 rounded w-1/3"></div>
        </div>
      </div>
    </div>
  </template>
</ClientOnly>
</template>

<script setup>
import { ref, onMounted } from "vue";
import FacebookAuthService from "~/service/FacebookAuthService";

const props = defineProps({
  showDebug: {
    type: Boolean,
    default: false,
  },
});

// Reactive state
const profile = ref(null);
const loading = ref(false);
const error = ref(null);

// Load profile data
const loadProfile = async () => {
  loading.value = true;
  error.value = null;

  try {
    // Get the Facebook token from localStorage
    const facebookToken = localStorage.getItem("facebook_token");
    if (!facebookToken) {
      throw new Error("No Facebook token found. Please login again.");
    }

    console.log("🔄 Loading basic Facebook profile...");
    const profileData = await FacebookAuthService.getUserProfile(facebookToken);
    profile.value = profileData;
    console.log("✅ Profile loaded successfully:", {
      name: profileData.name,
      email: profileData.email,
    });
  } catch (err) {
    console.error("❌ Failed to load profile:", err);
    error.value = err.message || "Failed to load profile data";
    
    // If it's an authentication error, clear the token
    if (err.message.includes('Authentication failed') || err.message.includes('login again')) {
      localStorage.removeItem('facebook_token');
      // Optionally redirect to login
      setTimeout(() => {
        navigateTo('/login');
      }, 3000);
    }
  } finally {
    loading.value = false;
  }
};

// Refresh profile
const refreshProfile = async () => {
  await loadProfile();
};

// Format date helper
const formatDate = (dateString) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateString;
  }
};

// Load profile on component mount
onMounted(() => {
  loadProfile();
});
</script>

<style scoped>
/* Add any custom styles here */
</style>
