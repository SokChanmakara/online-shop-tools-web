<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div
      class="bg-white shadow-sm border-b border-gray-200 rounded-xl ml-28 mr-28"
    >
      <div class="max-w-7xl mx-auto sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-4">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">My Profile</h1>
            <p class="text-sm text-gray-600">
              Manage your Facebook profile and account settings
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Facebook Profile Component -->
      <ProfileFacebookProfile :show-debug="showDebugInfo" />

      <!-- Account Management Section -->
      <div
        class="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6"
      >
        <h2 class="text-lg font-semibold text-gray-900 mb-6 flex items-center">
          <Icon name="mdi:account-cog" class="w-5 h-5 mr-2 text-blue-500" />
          Account Management
        </h2>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <!-- Facebook Connection -->
          <div
            class="flex items-center p-4 border border-green-200 bg-green-50 rounded-lg"
          >
            <Icon name="line-md:facebook" class="w-8 h-8 text-blue-600 mr-3" />
            <div>
              <p class="font-medium text-green-800">Facebook</p>
              <p class="text-sm text-green-600">Connected</p>
            </div>
          </div>

          <!-- Instagram Connection -->
          <div
            class="flex items-center p-4 border border-gray-200 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
          >
            <Icon name="line-md:instagram" class="w-8 h-8 text-pink-600 mr-3" />
            <div>
              <p class="font-medium text-gray-700">Instagram</p>
              <p class="text-sm text-gray-500">Connect</p>
            </div>
          </div>

          <!-- TikTok Connection -->
          <div
            class="flex items-center p-4 border border-gray-200 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
          >
            <Icon name="line-md:tiktok" class="w-8 h-8 text-black mr-3" />
            <div>
              <p class="font-medium text-gray-700">TikTok</p>
              <p class="text-sm text-gray-500">Connect</p>
            </div>
          </div>

          <!-- Telegram Connection -->
          <div
            class="flex items-center p-4 border border-gray-200 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
          >
            <Icon name="line-md:telegram" class="w-8 h-8 text-blue-500 mr-3" />
            <div>
              <p class="font-medium text-gray-700">Telegram</p>
              <p class="text-sm text-gray-500">Connect</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Settings Sections -->
      <div class="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Privacy & Policy -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3
            class="text-lg font-semibold text-gray-900 mb-4 flex items-center"
          >
            <Icon
              name="mdi:shield-account"
              class="w-5 h-5 mr-2 text-green-500"
            />
            Privacy & Policy
          </h3>
          <div class="space-y-3">
            <a
              href="#"
              class="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <span class="text-gray-700">Data Privacy Settings</span>
              <Icon name="mdi:chevron-right" class="w-5 h-5 text-gray-400" />
            </a>
            <a
              href="#"
              class="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <span class="text-gray-700">Cookie Preferences</span>
              <Icon name="mdi:chevron-right" class="w-5 h-5 text-gray-400" />
            </a>
            <a
              href="#"
              class="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <span class="text-gray-700">Privacy Policy</span>
              <Icon name="mdi:chevron-right" class="w-5 h-5 text-gray-400" />
            </a>
          </div>
        </div>

        <!-- Terms & Service -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3
            class="text-lg font-semibold text-gray-900 mb-4 flex items-center"
          >
            <Icon name="mdi:file-document" class="w-5 h-5 mr-2 text-blue-500" />
            Terms & Service
          </h3>
          <div class="space-y-3">
            <a
              href="#"
              class="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <span class="text-gray-700">Terms of Service</span>
              <Icon name="mdi:chevron-right" class="w-5 h-5 text-gray-400" />
            </a>
            <a
              href="#"
              class="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <span class="text-gray-700">Community Guidelines</span>
              <Icon name="mdi:chevron-right" class="w-5 h-5 text-gray-400" />
            </a>
            <a
              href="#"
              class="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <span class="text-gray-700">Support Center</span>
              <Icon name="mdi:chevron-right" class="w-5 h-5 text-gray-400" />
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
definePageMeta({
  title: "Profile",
  middleware: "auth",
});

// Reactive state
const showDebugInfo = ref(false);

// Set page meta
useHead({
  title: "My Profile - Facebook Integration",
  meta: [
    {
      name: "description",
      content: "Manage your Facebook profile and account settings",
    },
  ],
});
</script>
