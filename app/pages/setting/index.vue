<template>
  <div class="p-4">
    <h1 class="text-2xl font-bold mb-4">Settings</h1>
    <p class="text-gray-600">Manage your account settings and preferences here.</p>
  </div>
</template>

<script setup>
definePageMeta({
  title: 'Profile',
  middleware: 'auth'
})
</script>
