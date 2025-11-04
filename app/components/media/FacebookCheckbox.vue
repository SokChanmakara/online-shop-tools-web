
<script setup>
// import image from "@/assets/images/image.png";
import { ref, computed } from "vue";
import FacebookAuthService from "~/service/FacebookAuthService";
import FacebookPostingService from "~/service/FacebookPostingService";



// Facebook pages management
const pages = ref([]);
// const selectedPages = ref([]);
const isLoading = ref(false);
const error = ref(null);
const selectedPages = defineModel('selectedPages')


onMounted(() => {
    loadPages(); // Load Facebook pages when component mounts
});


// Computed properties for parent checkbox
const allSelected = computed(() => {
  return (
    pages.value.length > 0 && selectedPages.value.length === pages.value.length
  );
});

const isIndeterminate = computed(() => {
  return (
    selectedPages.value.length > 0 &&
    selectedPages.value.length < pages.value.length
  );
});

// Computed property to get the selected page for preview
const selectedPage = computed(() => {
  if (selectedPages.value.length === 1) {
    return pages.value.find((p) => p.id === selectedPages.value[0]);
  }
  return null;
});

// Computed property to get names of all selected pages
const selectedPagesNames = computed(() => {
  return selectedPages.value
    .map((pageId) => pages.value.find((p) => p.id === pageId)?.name)
    .filter((name) => name); // Remove any undefined names
});



function toggleAllFacebookPages() {
  if (allSelected.value) {
    selectedPages.value = [];
  } else {
    selectedPages.value = pages.value.map((page) => page.id);
  }
}

// Cache configuration
const CACHE_KEY = "facebook_pages_cache";
const CACHE_EXPIRY = 30 * 60 * 1000; // 30 minutes in milliseconds

// Check if cached data is still valid
function isCacheValid(timestamp) {
  return Date.now() - timestamp < CACHE_EXPIRY;
}

// Get pages from cache
function getCachedPages() {
  if (typeof window === "undefined") return null;

  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const { pages: cachedPages, timestamp } = JSON.parse(cached);

    if (isCacheValid(timestamp)) {
      return cachedPages;
    } else {
      // Cache expired, remove it
      localStorage.removeItem(CACHE_KEY);
      return null;
    }
  } catch (err) {
    console.error("Error reading cache:", err);
    localStorage.removeItem(CACHE_KEY);
    return null;
  }
}

// Save pages to cache
function setCachedPages(pagesData) {
  if (typeof window === "undefined") return;

  try {
    const cacheData = {
      pages: pagesData,
      timestamp: Date.now(),
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
  } catch (err) {
    console.error("Error saving to cache:", err);
  }
}

// Clear pages cache (useful for logout or manual refresh)
function clearPagesCache() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CACHE_KEY);
}

// Load Facebook pages with caching
async function loadPages(forceRefresh = false) {
  // Skip during SSR
  if (typeof window === "undefined") return;

  try {
    isLoading.value = true;
    error.value = null;

    // Check cache first (unless forced refresh)
    if (!forceRefresh) {
      const cachedPages = getCachedPages();
      if (cachedPages) {
        pages.value = cachedPages;
        console.log("Loaded pages from cache:", pages.value);
        isLoading.value = false;
        return;
      }
    }

    // Cache miss or forced refresh - fetch from API
    const token = FacebookAuthService.getToken();
    if (!token) {
      // Clear cache if no token (user logged out)
      clearPagesCache();
      throw new Error("No Facebook token found. Please login first.");
    }

    const response = await FacebookPostingService.getPages(token);
    const pagesData = response || [];

    // Update state and cache
    pages.value = pagesData;
    setCachedPages(pagesData);

    console.log("Loaded pages from API:", pages.value);
  } catch (err) {
    console.error("Error loading pages:", err);
    error.value = err.message;
    pages.value = [];
  } finally {
    isLoading.value = false;
  }
}

// Get cache status text for display
function getCacheStatusText() {
  if (typeof window === "undefined") return "";

  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return "Fetched from API";

    const { timestamp } = JSON.parse(cached);
    const age = Date.now() - timestamp;
    const remaining = CACHE_EXPIRY - age;

    if (remaining <= 0) return "Cache expired";

    const minutes = Math.floor(remaining / (60 * 1000));
    const seconds = Math.floor((remaining % (60 * 1000)) / 1000);
    return `Cached (expires in ${minutes}m ${seconds}s)`;
  } catch (err) {
    return "Cache error";
  }
}

</script>


<template>
    <div class="flex justify-between">
          <!-- Left: Parent + child checkboxes -->
          <div class="flex flex-col gap-2">
            <!-- Parent Checkbox with Refresh Button -->
            <div class="flex items-center gap-2">
              <label class="flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  :checked="allSelected"
                  :indeterminate.prop="isIndeterminate"
                  @change="toggleAllFacebookPages"
                />
                <Icon name="uil:facebook" style="color:inherit;" class="scale-125"/>
                Facebook
                <span
                  v-if="selectedPages.length > 0"
                  class="text-sm text-blue-600"
                >
                  ({{ selectedPages.length }} selected)
                </span>
              </label>
              <!-- <button
                @click="refreshPages"
                :disabled="isLoading"
                class="text-blue-500 hover:text-blue-700 disabled:text-gray-400 text-sm underline"
                type="button"
                title="Refresh pages"
              >
                {{ isLoading ? "Refreshing..." : "Refresh" }}
              </button> -->
            </div>

            <!-- Child Pages -->
            <div class="ml-6 flex flex-col gap-1">
              <!-- Loading state -->
              <div v-if="isLoading" class="text-gray-500 text-sm">
                Loading pages...
              </div>

              <!-- Error state -->
              <div v-else-if="error" class="text-red-500 text-sm">
                {{ error }}
              </div>

              <!-- Pages list -->
              <label
                v-for="page in pages"
                :key="page.id"
                class="flex items-center gap-2"
              >
                <input
                  type="checkbox"
                  v-model="selectedPages"
                  :value="page.id"
                />
                {{ page.name }}
              </label>

              <!-- No pages message -->
              <div
                v-if="!isLoading && !error && pages.length === 0"
                class="text-gray-500 text-sm"
              >
                No pages available
              </div>

              <!-- Cache status (for debugging - can be removed in production) -->
              <!-- <div
                v-if="pages.length > 0 && !isLoading"
                class="text-xs text-gray-400 mt-1"
              >
                {{ getCacheStatusText() }}
              </div> -->
            </div>

            <!-- Optional static checkboxes for other platforms -->
            
          </div>
        </div>
</template>