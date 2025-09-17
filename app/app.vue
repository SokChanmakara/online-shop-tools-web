<template>
  <div>
    <!-- Facebook SDK root div -->
    <div id="fb-root"></div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup>
// Add Facebook SDK script to the page
useHead({
  script: [
    {
      src: `https://connect.facebook.net/km_KH/sdk.js#xfbml=1&version=${useRuntimeConfig().public.facebookGraphVersion}.0&appId=${useRuntimeConfig().public.facebookAppId}` ,
      async: true,
      defer: true,
      crossorigin: 'anonymous'
    }
  ]
})
</script>
