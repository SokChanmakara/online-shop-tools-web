<template>
  <button @click="handleLogout" class="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
    Logout
  </button>
</template>

<script setup>
const { logout } = useAuth()

const handleLogout = async () => {
  console.log('🔐 Logging out...')
  await logout()
}
</script>
