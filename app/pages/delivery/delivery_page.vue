<template>
  <div>
    <h1>Delivery Page</h1>
    <p>Welcome to the delivery page!</p>
  </div>
  <pre>{{ user }}</pre>
</template>
<script setup>
definePageMeta({
  title: 'Delivery',
  middleware: 'auth'
})
</script>