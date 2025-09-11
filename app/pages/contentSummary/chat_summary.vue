<template>
  <div>
    <!-- <h1 class="text-xl sm:text-2xl font-bold text-dark mb-4 sm:mb-6">Chat Summary</h1> -->
    
    <!-- Statistics Section -->
    <!-- <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div class="bg-white rounded-lg p-4 shadow-sm border">
        <div class="text-2xl font-bold text-blue-600">{{ stats.total }}</div>
        <div class="text-sm text-gray-600">Total Inquiries</div>
      </div>
      <div class="bg-white rounded-lg p-4 shadow-sm border">
        <div class="text-2xl font-bold text-green-600">{{ stats.complete }}</div>
        <div class="text-sm text-gray-600">Complete Info</div>
      </div>
      <div class="bg-white rounded-lg p-4 shadow-sm border">
        <div class="text-2xl font-bold text-red-600">{{ stats.incomplete }}</div>
        <div class="text-sm text-gray-600">Missing Info</div>
      </div>
      <div class="bg-white rounded-lg p-4 shadow-sm border">
        <div class="text-2xl font-bold text-purple-600">{{ stats.completionRate }}%</div>
        <div class="text-sm text-gray-600">Completion Rate</div>
      </div>
    </div> -->

    <!-- Filter/Sort Section -->
    <div class="mt-10  mb-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
      
      <!-- Sort/Filter Buttons -->
      <div class="flex gap-2">
        <button 
          @click="setFilter('all')"
          :class="['px-3 py-1 rounded-md text-sm font-medium transition-colors', 
                   currentFilter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300']"
        >
          All ({{ stats.total }})
        </button>
        <button 
          @click="setFilter('complete')"
          :class="['px-3 py-1 rounded-md text-sm font-medium transition-colors', 
                   currentFilter === 'complete' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300']"
        >
          Bought ({{ stats.complete }})
        </button>
        <button class=" bg-gray-200 px-3 py-1 rounded-md text-sm font-medium transition-colors">
          Asking (2)
        </button>
        <button 
          @click="setFilter('incomplete')"
          :class="['px-3 py-1 rounded-md text-sm font-medium transition-colors', 
                   currentFilter === 'incomplete' ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300']"
        >
          Other ({{ stats.incomplete }})
        </button>
        <button class="bg-gray-200 px-3 py-1 rounded-md text-sm font-medium transition-colors">
          Delivered (0)
        </button>
        <button class="bg-gray-200 px-3 py-1 rounded-md text-sm font-medium transition-colors">
          Cancelled (0)
        </button>
      </div>
      <!-- Search/Filter Controls -->
      <div class="flex items-center gap-2">
        <button class="flex items-center gap-1 px-3 py-1 rounded-md text-sm font-medium bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors">
          <Icon name="material-symbols:filter-list" class="w-4 h-4" />
          <span>Filter</span>
        </button>
        <input 
          type="text" 
          placeholder="Search chats..."
          class="px-3 py-1 border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>
    </div>
  </div>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
    <div v-if="loading" class="col-span-full text-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
      <p class="mt-2 text-gray-600">Loading chat data...</p>
    </div>
    <div v-else-if="error" class="col-span-full text-center py-8">
      <p class="text-red-500">{{ error }}</p>
      <button 
        @click="loadBuyerData" 
        class="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Retry
      </button>
    </div>
    <ContentSummaryCard
      v-else
      v-for="(buyer, i) in filteredBuyers"
      :key="buyer.id || i"
      :buyer="buyer"
      @contact="handleContact"
    />
    <div v-if="!loading && filteredBuyers.length === 0 && buyers.length > 0" class="col-span-full text-center py-8">
      <p class="text-gray-500">No buyers match the current filter</p>
    </div>
    <div v-if="!loading && buyers.length === 0" class="col-span-full text-center py-8">
      <p class="text-gray-500">No chat data available</p>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'

// Use the buyers composable
const { fetchBuyers, contactBuyer, getBuyerStats } = useBuyers()

// Reactive data
const buyers = ref([])
const loading = ref(false)
const error = ref('')
const currentFilter = ref('all')

// Computed statistics
const stats = computed(() => getBuyerStats(groupedBuyers.value))

// Group buyers by userId and combine their messages
const groupedBuyers = computed(() => {
  const grouped = {}
  
  buyers.value.forEach(buyer => {
    const userId = buyer.userId || buyer.id
    
    if (!grouped[userId]) {
      // Create new grouped buyer entry
      grouped[userId] = {
        ...buyer,
        messages: [buyer.message].filter(Boolean), // Start with current message if exists
        allMessages: [buyer] // Keep all original buyer objects for reference
      }
    } else {
      // Add message to existing group
      if (buyer.message) {
        grouped[userId].messages.push(buyer.message)
      }
      grouped[userId].allMessages.push(buyer)
      
      // Update with most recent data (last entry)
      grouped[userId] = {
        ...grouped[userId],
        ...buyer,
        messages: grouped[userId].messages,
        allMessages: grouped[userId].allMessages
      }
    }
  })
  
  return Object.values(grouped)
})

// Computed filtered buyers based on current filter
const filteredBuyers = computed(() => {
  if (currentFilter.value === 'all') {
    return groupedBuyers.value
  } else if (currentFilter.value === 'complete') {
    return groupedBuyers.value.filter(buyer => buyer.isComplete)
  } else if (currentFilter.value === 'incomplete') {
    return groupedBuyers.value.filter(buyer => !buyer.isComplete)
  }
  return groupedBuyers.value
})

// Filter functions
const setFilter = (filter) => {
  currentFilter.value = filter
}

// Fetch buyer data from API
const loadBuyerData = async () => {
  loading.value = true
  error.value = ''
  
  try {
    buyers.value = await fetchBuyers()
  } catch (err) {
    console.error('Error loading buyer data:', err)
    error.value = 'Failed to load chat data. Please try again.'
  } finally {
    loading.value = false
  }
}

// Handle contact buyer action
const handleContact = (buyer) => {
  try {
    contactBuyer(buyer)
  } catch (err) {
    alert(err.message)
  }
}

// Load data on component mount
onMounted(() => {
  loadBuyerData()
})
</script>



