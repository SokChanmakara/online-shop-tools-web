<template>
  <div>
    <!-- Profile Card -->
    <div class="rounded-lg flex items-center flex-col">
      <!-- Profile Picture and Info -->
      <div class="flex items-center gap-3">
        <div
          class="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center overflow-hidden"
        >
          <img
            v-if="user?.profilePicture"
            :src="user.profilePicture"
            :alt="user.name"
            class="w-full h-full object-cover"
          />
          <Icon v-else name="mdi:account" class="text-light w-8 h-8" />
        </div>
        <div class="flex-1">
          <h3 class="text-light font-medium text-sm">{{ user?.name || 'Guest User' }}</h3>
          <!-- <p class="text-gray-300 text-xs">{{ user?.email || 'No email' }}</p> -->
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import FacebookAuthService from '~/service/FacebookAuthService'

// Reactive state
const user = ref(null)

// Load user profile
const loadUser = async () => {
  try {
    const facebookToken = localStorage.getItem('facebook_token')
    if (!facebookToken) {
      console.log('No Facebook token found')
      return
    }

    const profileData = await FacebookAuthService.getUserProfile(facebookToken)
    user.value = {
      name: profileData.name,
      email: profileData.email,
      profilePicture: profileData.picture?.data?.url
    }
  } catch (error) {
    console.error('Failed to load user profile:', error)
    // Don't show error in this small component, just keep it as guest
  }
}

// Load user on mount
onMounted(() => {
  loadUser()
})
</script>