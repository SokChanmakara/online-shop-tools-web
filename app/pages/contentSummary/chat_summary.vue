<template>
  <div>
    <div
      class="mt-10 mb-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between"
    >
      <!-- Sort/Filter Buttons -->
      <div class="flex gap-2">
        <button
          @click="setFilter('all')"
          :class="[
            'px-3 py-1 rounded-md text-sm font-medium transition-colors',
            currentFilter === 'all'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300',
          ]"
        >
          All ({{ stats.total }})
        </button>
        <button
          @click="setFilter('complete')"
          :class="[
            'px-3 py-1 rounded-md text-sm font-medium transition-colors',
            currentFilter === 'complete'
              ? 'bg-green-500 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300',
          ]"
        >
          Bought ({{ stats.complete }})
        </button>
        <button
          @click="setFilter('asking')"
          class="bg-gray-200 px-3 py-1 rounded-md text-sm font-medium transition-colors"
        >
          Asking (2)
        </button>
        <button
          @click="setFilter('incomplete')"
          :class="[
            'px-3 py-1 rounded-md text-sm font-medium transition-colors',
            currentFilter === 'incomplete'
              ? 'bg-red-500 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300',
          ]"
        >
          Other ({{ stats.incomplete }})
        </button>
        <button
          class="bg-gray-200 px-3 py-1 rounded-md text-sm font-medium transition-colors"
        >
          Cancelled (0)
        </button>
        <select
          v-if="pages.length > 0"
          v-model="selectedPageId"
          class="px-3 py-1 rounded-md text-sm font-medium bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
          @change="handlePageChange"
        >
          <option value="">All Pages</option>
          <option v-for="page in pages" :key="page.id" :value="page.id">
            {{ page.name || page.title || `Page ${page.id}` }}
          </option>
        </select>
      </div>
      <!-- Search/Filter Controls -->
      <div class="flex items-center gap-2">
        <button
          class="flex items-center gap-1 px-3 py-1 rounded-md text-sm font-medium bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
        >
          <Icon name="material-symbols:filter-list" class="w-4 h-4" />
          <span>Filter</span>
        </button>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search chats..."
          class="px-3 py-1 border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>
    </div>
  </div>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
    <div v-if="loading" class="col-span-full text-center py-8">
      <div
        class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"
      ></div>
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
      :key="`buyer-${buyer.id || buyer.userId || i}`"
      :buyer="buyer"
      @contact="handleContact"
    />
    <div
      v-if="!loading && filteredBuyers.length === 0 && buyers.length > 0"
      class="col-span-full text-center py-8"
    >
      <p class="text-gray-500">No buyers match the current filter</p>
    </div>
    <div
      v-if="!loading && buyers.length === 0"
      class="col-span-full text-center py-8"
    >
      <p class="text-gray-500">Message and Comment Not Available ˶ᵔ ᵕ ᵔ˶</p>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import ContentSummaryCard from "~/components/app/content-summary-card.vue";
definePageMeta({
  title: "Messages",
});

// Use the buyers composable
const { fetchBuyers, fetchBuyersWithFacebookData, contactBuyer, getBuyerStats } = useBuyers();

// Use the Facebook pages composable
const { pages, loadPages } = useFacebookPages();

// Reactive data
const buyers = ref([]);
const loading = ref(false);
const error = ref("");
const currentFilter = ref("all");
const searchQuery = ref("");

// Computed statistics
const stats = computed(() => getBuyerStats(groupedBuyers.value));

// Group buyers by userId and combine their messages
const groupedBuyers = computed(() => {
  const grouped = {};

  buyers.value.forEach((buyer) => {
    const userId = buyer.userId || buyer.id;

    if (!grouped[userId]) {
      // Create new grouped buyer entry
      grouped[userId] = {
        ...buyer,
        messages: [buyer.message].filter(Boolean), // Start with current message if exists
        allMessages: [buyer], // Keep all original buyer objects for reference
      };
    } else {
      // Add message to existing group
      if (buyer.message) {
        grouped[userId].messages.push(buyer.message);
      }
      grouped[userId].allMessages.push(buyer);

      // Update with most recent data (last entry)
      grouped[userId] = {
        ...grouped[userId],
        ...buyer,
        messages: grouped[userId].messages,
        allMessages: grouped[userId].allMessages,
      };
    }
  });

  const result = Object.values(grouped);
  console.log("Grouped buyers result:", result);
  return result;
});

// Computed filtered buyers based on current filter
const filteredBuyers = computed(() => {
  let filtered = groupedBuyers.value;
  
  // Filter by status
  if (currentFilter.value === "complete") {
    filtered = filtered.filter((buyer) => buyer.isComplete);
  } else if (currentFilter.value === "incomplete") {
    filtered = filtered.filter((buyer) => !buyer.isComplete);
  }
  
  // Filter by selected page
  if (selectedPageId.value) {
    filtered = filtered.filter((buyer) => 
      buyer.pageId === selectedPageId.value || 
      buyer.socialPageId === selectedPageId.value
    );
  }
  
  // Filter by search query (name)
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase().trim();
    filtered = filtered.filter((buyer) => {
      const name = buyer.name || buyer.userName || buyer.customerName || '';
      return name.toLowerCase().includes(query);
    });
  }
  
  return filtered;
});

// Filter functions
const setFilter = (filter) => {
  currentFilter.value = filter;
};

// Selected page for filtering
const selectedPageId = ref('');

// Handle page selection change
const handlePageChange = (event) => {
  selectedPageId.value = event.target.value;
  console.log("Selected page:", selectedPageId.value);
  
  // Reload buyer data when page selection changes to get fresh Facebook data
  if (selectedPageId.value) {
    console.log("🔄 Reloading buyers for selected page:", selectedPageId.value);
    loadBuyerData();
  }
};

// Fetch buyer data from API with Facebook integration
const loadBuyerData = async () => {
  loading.value = true;
  error.value = "";

  try {
    // Try to get real Facebook data if pages are available
    let fetchedBuyers;
    
    if (pages.value && pages.value.length > 0) {
      console.log("🔄 Using Facebook pages for real conversation data");
      fetchedBuyers = await fetchBuyersWithFacebookData(pages.value);
    } else {
      console.log("📋 No Facebook pages available, using fallback data");
      fetchedBuyers = await fetchBuyers();
    }
    
    console.log("Fetched buyers:", fetchedBuyers);
    console.log("First buyer sample:", fetchedBuyers[0]);

    // Ensure all buyers have valid string IDs
    const validatedBuyers = fetchedBuyers.map((buyer, index) => ({
      ...buyer,
      id: String(buyer.id || buyer.userId || `temp-${index}`),
      userId: String(buyer.userId || buyer.id || `user-${index}`),
    }));

    buyers.value = validatedBuyers;
  } catch (err) {
    console.error("Error loading buyer data:", err);
    error.value = "Failed to load chat data. Please try again.";
  } finally {
    loading.value = false;
  }
};

// Handle contact buyer action
const handleContact = (buyer) => {
  try {
    console.log("handleContact called with buyer:", buyer);
    console.log("buyer type:", typeof buyer);
    console.log("buyer.id:", buyer.id, "type:", typeof buyer.id);
    contactBuyer(buyer);
  } catch (err) {
    console.error("Error in handleContact:", err);
    alert(err.message);
  }
};

// Load data on component mount
onMounted(async () => {
  console.log("Chat summary component mounted");
  
  // Load Facebook pages first
  await loadPages();
  
  // Then load buyer data (which might use Facebook pages if available)
  await loadBuyerData();
});
</script>
