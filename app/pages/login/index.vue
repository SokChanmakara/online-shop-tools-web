<template>
  <div>
    <p>Facebook Login Demo</p>
    <LoginButton/>
    
    <!-- Temporary backend connection test -->
    <div class="mt-8">
      <BackendTest />
    </div>
  </div>
</template>
<script setup>
definePageMeta({
  layout: false
})
</script>