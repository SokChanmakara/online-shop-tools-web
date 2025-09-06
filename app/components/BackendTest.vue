<template>
  <div class="p-4">
    <h2 class="text-xl font-bold mb-4">Backend Connection Test</h2>
    <button @click="testConnection" class="bg-blue-500 text-white px-4 py-2 rounded">
      Test Backend Connection
    </button>
    <div v-if="result" class="mt-4 p-2 border rounded">
      <pre>{{ result }}</pre>
    </div>
  </div>
</template>

<script setup>
const result = ref('')

const testConnection = async () => {
  try {
    result.value = 'Testing connection...'
    
    const response = await fetch('http://localhost:3000/auth/verify', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.text()
    result.value = `Status: ${response.status}\nResponse: ${data}`
    
    console.log('Backend test response:', {
      status: response.status,
      data: data
    })
  } catch (error) {
    result.value = `Error: ${error.message}`
    console.error('Backend connection error:', error)
  }
}
</script>
