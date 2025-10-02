<template>
  <div class="flex w-full h-screen">
    <!-- Create Post Section -->
    <div
      :style="{ width: leftWidth + 'px' }"
      class="p-4 bg-gray-50 overflow-auto"
    >
      <CreatePostPopUp
        v-if="isPopupVisible"
        @close="isPopupVisible = false"
        @addImage="attatchimage()"
        @addVideo="attatchVideo()"
      />
      <form action="" class="w-full">
        <div class="flex flex-col gap-4 mb-4">
          <textarea
            v-model="postMessage"
            rows="6"
            class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Write your thoughts here..."
          ></textarea>
        </div>
        <!-- Image Preview -->
        <div class="mb-4">
          <!-- Clear all button (only show if there are media items) -->
          <div v-if="previews_images.length > 0" class="mb-2 flex justify-end">
            <button
              @click="clearAllMedia"
              type="button"
              class="text-red-500 hover:text-red-700 text-sm underline"
            >
              Clear All Media
            </button>
          </div>
          <!-- Case 1: exactly 2 images -->
          <div v-if="previews_images.length === 2" class="w-full flex gap-2">
            <div
              v-for="(media, i) in previews_images"
              :key="i"
              class="relative w-1/2"
            >
              <!-- Image preview -->
              <img
                v-if="fileTypes[i] === 'image'"
                :src="media"
                @click="openModal(i)"
                alt="post image"
                class="w-full h-128 object-cover rounded-lg shadow cursor-pointer"
              />
              <!-- Video preview -->
              <video
                v-else-if="fileTypes[i] === 'video'"
                :src="media"
                @click="openModal(i)"
                class="w-full h-128 object-cover rounded-lg shadow cursor-pointer"
                controls
                preload="metadata"
              >
                Your browser does not support the video tag.
              </video>
              <button
                @click="removeMedia(i)"
                class="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
              >
                ×
              </button>
            </div>
          </div>

          <!-- Case 2: 1 image -->
          <div
            v-else-if="previews_images.length === 1"
            class="inline-block relative"
          >
            <!-- Image preview -->
            <img
              v-if="fileTypes[0] === 'image'"
              :src="previews_images[0]"
              @click="openModal(0)"
              alt="post image"
              class="w-20 h-20 rounded-lg shadow cursor-pointer object-cover"
            />

            <!-- Video preview -->
            <video
              v-else-if="fileTypes[0] === 'video'"
              :src="previews_images[0]"
              @click="openModal(0)"
              class="w-64 h-40 rounded-lg shadow cursor-pointer object-cover"
              controls
              preload="metadata"
            >
              Your browser does not support the video tag.
            </video>

            <!-- Remove button -->
            <button
              @click="removeMedia(0)"
              class="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 shadow"
            >
              ×
            </button>
          </div>

          <!-- Case 3: > 2 images -->
          <div v-else class="w-full flex flex-col items-start gap-4">
            <!-- First image large -->
            <!-- <div class="relative w-full">
              <img
                :src="previews_images[0]"
                alt="main post image"
                class="w-full h-128 rounded-lg shadow cursor-pointer object-cover"
                @click="openModal(0)"
              />
              <button
                @click="removeMedia(0)"
                class="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
              >
                ×
              </button>
            </div> -->

            <!-- Remaining images -->
            <div
              class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 w-full mx-auto"
            >
              <div
                v-for="(media, i) in previews_images.slice(1, 5)"
                :key="i"
                class="relative"
              >
                <!-- Image preview -->
                <img
                  v-if="fileTypes[i + 1] === 'image'"
                  :src="media"
                  alt="post image"
                  class="w-full h-40 object-cover rounded-lg shadow cursor-pointer"
                  @click="openModal(i + 1)"
                />
                <!-- Video preview -->
                <video
                  v-else-if="fileTypes[i + 1] === 'video'"
                  :src="media"
                  class="w-full h-40 object-cover rounded-lg shadow cursor-pointer"
                  @click="openModal(i + 1)"
                  preload="metadata"
                  muted
                >
                  Your browser does not support the video tag.
                </video>

                <!-- Remove button -->
                <button
                  type="button"
                  @click="removeMedia(i + 1)"
                  class="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                >
                  ×
                </button>

                <!-- Video play icon overlay for videos in grid -->
                <div
                  v-if="fileTypes[i + 1] === 'video'"
                  class="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                  <div class="bg-black bg-opacity-50 rounded-full p-2">
                    <Icon name="majesticons:play" class="w-6 h-6 text-white" />
                  </div>
                </div>

                <!-- Overlay if more remain -->
                <div
                  v-if="i === 3 && previews_images.length > 5"
                  class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg cursor-pointer"
                  @click="openModal(i + 1)"
                >
                  <span class="text-white text-lg font-semibold">
                    +{{ previews_images.length - 5 }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- Add to your post -->
        <div
          class="mb-4 flex items-center justify-between px-4 border-2 border-solid rounded-md"
        >
          <!-- Main button -->
          <button
            @click="isPopupVisible = true"
            class="flex-1 h-10 text-start pl-4"
            type="button"
            id="popup"
          >
            <!-- Optional text or placeholder -->
            Select file...
          </button>

          <!-- Image/Video buttons -->
          <div class="flex gap-2 ml-4">
            <button
              @click="attatchimage()"
              class="px-3 flex items-center gap-1 py-1 rounded-md hover:bg-slate-200"
              type="button"
            >
              <Icon name="majesticons:image" class="w-5 h-5 text-gray-500" />
            </button>
            <button
              @click="attatchVideo()"
              class="px-3 flex items-center gap-1 py-1 rounded-md hover:bg-slate-200"
              type="button"
            >
              <Icon
                name="majesticons:video-plus"
                class="w-5 h-5 text-gray-500"
              />
            </button>
          </div>
        </div>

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
            <label class="flex items-center gap-2 font-medium">
              <input type="checkbox" /> TikTok
            </label>
            <label class="flex items-center gap-2 font-medium">
              <input type="checkbox" /> Instagram
            </label>
            <label class="flex items-center gap-2 font-medium">
              <input type="checkbox" /> Telegram
            </label>
          </div>
        </div>
      </form>
      <div class="flex justify-center mt-10">
        <!-- Right: Post button -->
        <button
          type="button"
          class="bg-blue-500 px-[50px] h-[40px] text-white rounded-md disabled:bg-gray-400 disabled:cursor-not-allowed"
          @click="postToSelectedPages"
          :disabled="isPosting"
        >
          <span v-if="isPosting"> Posting... </span>
          <span v-else-if="selectedPages.length === 0"> Post </span>
          <span v-else-if="selectedPages.length === 1"> Post to 1 page </span>
          <span v-else> Post to {{ selectedPages.length }} pages </span>
        </button>
      </div>

      <!-- Success message with Facebook link -->
      <div
        v-if="lastPostResult"
        class="mt-4 p-4 bg-green-100 border border-green-400 rounded-lg"
      >
        <div class="text-green-800">
          <p class="font-semibold mb-2">
            Successfully posted to {{ lastPostResult.totalPosts || 1 }}
            {{ lastPostResult.totalPosts === 1 ? "page" : "pages" }}!
          </p>

          <!-- Show links for all posted pages -->
          <div
            v-if="
              lastPostResult.allResults && lastPostResult.allResults.length > 0
            "
            class="space-y-1"
          >
            <div
              v-for="(result, index) in lastPostResult.allResults"
              :key="index"
              class="flex items-center gap-2"
            >
              <span class="text-sm font-medium"
                >{{ result.pageName || `Page ${index + 1}` }}:</span
              >
              <a
                :href="`https://www.facebook.com/${result.id}`"
                target="_blank"
                class="text-blue-600 hover:underline text-sm"
              >
                View Post
              </a>
            </div>
          </div>

          <!-- Fallback for single post -->
          <a
            v-else
            :href="`https://www.facebook.com/${lastPostResult.id}`"
            target="_blank"
            class="text-blue-600 hover:underline"
          >
            View Post
          </a>
        </div>
      </div>

      <PopupMessage
        :visible="popupVisible"
        :title="popupTitle"
        :message="popupMessage"
        @close="popupVisible = false"
      />
    </div>

    <!-- Splitter bar -->
    <div
      class="w-1 cursor-col-resize bg-gray-300 hover:bg-gray-400"
      @mousedown="startResize"
    ></div>

    <!-- Posts Section -->
    <div class="flex-1 overflow-auto p-4 bg-white mb-4">
      <!-- Preview Header -->
      <div class="mb-4 text-center">
        <h3 class="text-lg font-semibold text-gray-800">
          Post Preview
          <span v-if="selectedPages.length > 0" class="text-blue-600">
            ({{ selectedPages.length }}
            {{ selectedPages.length === 1 ? "page" : "pages" }})
          </span>
        </h3>
      </div>

      <!-- No pages selected message -->
      <div v-if="selectedPages.length === 0" class="text-center py-8">
        <Icon
          name="line-md:account-alert"
          class="w-16 h-16 text-gray-400 mx-auto mb-4"
        />
        <p class="text-gray-500 text-lg">No Pages Selected Yet</p>
      </div>

      <!-- Multiple page previews -->
      <div v-else class="space-y-6 relative">
        <div
          v-for="(pageId, index) in selectedPages"
          :key="pageId"
          class="p-4 bg-white rounded-lg shadow border-l-4 border-blue-500 relative"
        >
          <!-- Page counter badge -->
          <div
            class="absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full"
          >
            {{ index + 1 }} of {{ selectedPages.length }}
          </div>
          <!-- Page Header -->
          <div
            class="flex items-center space-x-2 mb-4 pb-3 border-b border-gray-200"
          >
            <img
              :src="`https://graph.facebook.com/${pageId}/picture?type=small`"
              :alt="getPageName(pageId)"
              class="w-10 h-10 rounded-full object-cover"
              @error="handleImageError"
            />
            <div>
              <p class="font-semibold text-gray-900">
                {{ getPageName(pageId) }}
              </p>
              <p class="text-xs text-gray-500">Facebook Page</p>
            </div>
          </div>

          <!-- Post Content Preview -->
          <!-- Post text -->
          <div class="my-4" v-if="postMessage.trim()">
            <p class="whitespace-pre-wrap text-gray-800">{{ postMessage }}</p>
          </div>

          <!-- Empty state when no content -->
          <div
            v-if="!postMessage.trim() && previews_images.length === 0"
            class="my-4 p-4 border-2 border-dashed border-gray-300 rounded-lg text-center"
          >
            <p class="text-gray-500 text-sm">
              Add text or media to see preview
            </p>
          </div>

          <!-- Post Images -->
          <div class="mb-4" v-if="previews_images.length > 0">
            <!-- Case 1: exactly 2 images -->
            <div v-if="previews_images.length === 2" class="w-full flex gap-2">
              <div v-for="(media, i) in previews_images" :key="i" class="w-1/2">
                <!-- Image preview -->
                <img
                  v-if="fileTypes[i] === 'image'"
                  :src="media"
                  @click="openModal(i)"
                  alt="post image"
                  class="w-full h-32 object-cover rounded-lg shadow cursor-pointer"
                />
                <!-- Video preview -->
                <video
                  v-else-if="fileTypes[i] === 'video'"
                  :src="media"
                  @click="openModal(i)"
                  class="w-full h-32 object-cover rounded-lg shadow cursor-pointer"
                  controls
                  preload="metadata"
                >
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>

            <!-- Case 2: 1 image -->
            <div
              v-else-if="previews_images.length === 1"
              class="w-full flex items-center justify-center"
            >
              <!-- Image preview -->
              <img
                v-if="fileTypes[0] === 'image'"
                :src="previews_images[0]"
                @click="openModal(0)"
                alt="post image"
                class="w-full h-40 rounded-lg shadow cursor-pointer object-cover"
              />
              <!-- Video preview -->
              <video
                v-else-if="fileTypes[0] === 'video'"
                :src="previews_images[0]"
                @click="openModal(0)"
                class="w-full h-40 rounded-lg shadow cursor-pointer"
                controls
                preload="metadata"
              >
                Your browser does not support the video tag.
              </video>
            </div>

            <!-- Case 3: > 2 images -->
            <div v-else class="w-full flex flex-col items-start gap-4">
              <!-- Grid of images -->
              <div class="grid grid-cols-2 md:grid-cols-3 gap-2 w-full">
                <div
                  v-for="(media, i) in previews_images.slice(0, 6)"
                  :key="i"
                  class="relative"
                >
                  <!-- Image preview -->
                  <img
                    v-if="fileTypes[i] === 'image'"
                    :src="media"
                    alt="post image"
                    class="w-full h-24 object-cover rounded-lg shadow cursor-pointer"
                    @click="openModal(i)"
                  />
                  <!-- Video preview -->
                  <video
                    v-else-if="fileTypes[i] === 'video'"
                    :src="media"
                    class="w-full h-24 object-cover rounded-lg shadow cursor-pointer"
                    @click="openModal(i)"
                    preload="metadata"
                    muted
                  >
                    Your browser does not support the video tag.
                  </video>

                  <!-- Video play icon overlay for videos -->
                  <div
                    v-if="fileTypes[i] === 'video'"
                    class="absolute inset-0 flex items-center justify-center pointer-events-none"
                  >
                    <div class="bg-black bg-opacity-50 rounded-full p-1">
                      <Icon
                        name="majesticons:play"
                        class="w-4 h-4 text-white"
                      />
                    </div>
                  </div>

                  <!-- Overlay if more remain -->
                  <div
                    v-if="i === 5 && previews_images.length > 6"
                    class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg cursor-pointer"
                    @click="openModal(i)"
                  >
                    <span class="text-white text-sm font-semibold">
                      +{{ previews_images.length - 6 }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Post footer -->
          <div
            class="flex items-center justify-between mt-3 pt-3 border-t border-gray-200"
          >
            <div class="text-xs text-gray-500">Add to your post</div>
            <div class="text-xs text-gray-400">
              <Icon
                name="material-symbols-light:photo-library-rounded"
                class="text-green-500 w-6 h-6"
              />
              <Icon
                name="material-symbols-light:videocam"
                class="text-blue-500 w-6 h-6"
              />
              <Icon
                name="ic:outline-emoji-emotions"
                class="text-orange-500 w-6 h-6"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal for All Images -->
    <div
      v-if="showModal"
      class="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
      @click.self="closeModal"
    >
      <!-- Close button -->
      <button
        class="absolute top-6 right-6 text-white text-2xl"
        @click="closeModal"
      >
        ✕
      </button>

      <!-- Previous button -->
      <button
        class="absolute left-6 text-white text-3xl bg-black bg-opacity-40 p-2 rounded-full"
        @click.stop="prevImage"
      >
        ‹
      </button>

      <!-- Image/Video -->
      <div class="max-h-[90%] max-w-[90%] rounded-lg shadow-lg">
        <!-- Image modal -->
        <img
          v-if="fileTypes[currentIndex] === 'image'"
          :src="previews_images[currentIndex]"
          alt="modal image"
          class="max-h-[90%] max-w-[90%] rounded-lg shadow-lg"
        />
        <!-- Video modal -->
        <video
          v-else-if="fileTypes[currentIndex] === 'video'"
          :src="previews_images[currentIndex]"
          class="max-h-[90%] max-w-[90%] rounded-lg shadow-lg"
          controls
          autoplay
        >
          Your browser does not support the video tag.
        </video>
      </div>

      <!-- Next button -->
      <button
        class="absolute right-6 text-white text-3xl bg-black bg-opacity-40 p-2 rounded-full"
        @click.stop="nextImage"
      >
        ›
      </button>
    </div>
  </div>
</template>

<script setup>
// import image from "@/assets/images/image.png";
import CreatePostPopUp from "@/components/create_post/Pop-up.vue";
import { ref, watch, computed } from "vue";
import FacebookAuthService from "~/service/FacebookAuthService";
import FacebookPostingService from "~/service/FacebookPostingService";
import PopupMessage from "@/components/create_post/PopupMessage.vue";

const images = ref([]);
const previews_images = ref([]);
const selectedFiles = ref([]); // Store actual file objects
const fileTypes = ref([]); // Store file types ('image' or 'video')
const postMessage = ref(""); // Store the post message
const showModal = ref(false);
const currentIndex = ref(0);
const isPosting = ref(false); // Loading state for posting
const popupVisible = ref(false);
const popupTitle = ref("");
const popupMessage = ref("");
const lastPostResult = ref(null); // Store the last successful post result

function showPopup(message, title = "Notification") {
  popupMessage.value = message;
  popupTitle.value = title;
  popupVisible.value = true;
}

function attatchimage() {
  // Skip during SSR
  if (typeof document === "undefined") return;

  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.multiple = true;

  input.onchange = (event) => {
    const files = event.target.files;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      selectedFiles.value.push(file); // Store actual file
      images.value.push(file);
      fileTypes.value.push("image"); // Track that this is an image
      previews_images.value.push(URL.createObjectURL(file));
    }
  };

  input.click();
  isPopupVisible.value = false;
}

// Facebook pages management
const pages = ref([]);
const selectedPages = ref([]);
const isLoading = ref(false);
const error = ref(null);

// Computed properties for parent checkbox
const allSelected = computed(() => {
  return (
    pages.value.length > 0 && selectedPages.value.length === pages.value.length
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

const handleImageError = (event) => {
  event.target.style.display = "none";
};

// Helper function to get page name by ID
function getPageName(pageId) {
  const page = pages.value.find((p) => p.id === pageId);
  return page ? page.name : `Page ${pageId}`;
}

const isIndeterminate = computed(() => {
  return (
    selectedPages.value.length > 0 &&
    selectedPages.value.length < pages.value.length
  );
});

// Toggle all Facebook pages
function toggleAllFacebookPages() {
  if (allSelected.value) {
    selectedPages.value = [];
  } else {
    selectedPages.value = pages.value.map((page) => page.id);
  }
}

// Refresh pages (force API call)
async function refreshPages() {
  await loadPages(true); // Force refresh from API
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

// Post to selected pages
async function postToSelectedPages() {
  if (typeof window === "undefined") return;

  try {
    isPosting.value = true;
    lastPostResult.value = null; // Clear previous result

    // Validate inputs
    if (selectedPages.value.length === 0) {
      showPopup("Please select at least one Social Media to post to.");
      return;
    }

    if (!postMessage.value.trim() && selectedFiles.value.length === 0) {
      showPopup("Please add some content to your post (text or media).");
      return;
    }

    const user_token = FacebookAuthService.getToken();
    if (!user_token) {
      showPopup("Please log in to Facebook first.");
      return;
    }

    const pagesData = await FacebookPostingService.getPages(user_token);

    // Filter pages based on selected page IDs
    const selectedPagesData = pagesData.filter((page) =>
      selectedPages.value.includes(page.id)
    );

    console.log("Posting to pages:", selectedPagesData);

    // Process each selected page
    let successfulPosts = [];
    let failedPosts = [];

    for (const page of selectedPagesData) {
      try {
        let postResult;

        if (selectedFiles.value.length === 0) {
          // Text-only post
          postResult = await FacebookPostingService.postToPages_Messages(
            page.access_token,
            page.id,
            postMessage.value
          );
        } else if (selectedFiles.value.length === 1) {
          // Single media post
          const file = selectedFiles.value[0];

          if (file.type.startsWith("image/")) {
            postResult = await FacebookPostingService.postToPages_Images(
              page.access_token,
              page.id,
              postMessage.value,
              file
            );
          } else if (file.type.startsWith("video/")) {
            postResult = await FacebookPostingService.postToPages_Videos(
              page.access_token,
              page.id,
              postMessage.value,
              file
            );
          }
        } else {
          // Multiple media (gallery) - post as single gallery post
          postResult = await FacebookPostingService.posts_image_text_video(
            page.access_token,
            page.id,
            postMessage.value,
            selectedFiles.value,
            "gallery"
          );
        }

        if (postResult && postResult.id) {
          successfulPosts.push({
            ...postResult,
            pageName: page.name,
            pageId: page.id,
          });
        }
        console.log(`Successfully posted to ${page.name}:`, postResult);
      } catch (pageError) {
        console.error(`Failed to post to ${page.name}:`, pageError);
        failedPosts.push({
          pageName: page.name,
          error: pageError.message,
        });
      }
    }

    // Handle results
    if (successfulPosts.length > 0) {
      lastPostResult.value = {
        ...successfulPosts[0],
        totalPosts: successfulPosts.length,
        allResults: successfulPosts,
      };
    }

    // Show appropriate messages
    if (successfulPosts.length > 0 && failedPosts.length === 0) {
      // All succeeded
      const successMessage =
        successfulPosts.length === 1
          ? "Post published successfully!"
          : `Posts published successfully to all ${successfulPosts.length} pages!`;
      showPopup(successMessage, "Success");
    } else if (successfulPosts.length > 0 && failedPosts.length > 0) {
      // Some succeeded, some failed
      const message = `Posts published to ${successfulPosts.length} pages. ${
        failedPosts.length
      } failed: ${failedPosts.map((f) => f.pageName).join(", ")}`;
      showPopup(message, "Partial Success");
    } else if (failedPosts.length > 0) {
      // All failed
      const message = `Failed to post to all pages: ${failedPosts
        .map((f) => `${f.pageName} (${f.error})`)
        .join(", ")}`;
      showPopup(message, "Error");
    }

    // Clear form after posting (only if at least one succeeded)
    if (successfulPosts.length > 0) {
      postMessage.value = "";
      selectedFiles.value = [];
      previews_images.value = [];
      fileTypes.value = [];
      selectedPages.value = [];
    }
  } catch (err) {
    console.error("Error posting to pages:", err);
    showPopup(`Error posting: ${err.message}`);
  } finally {
    isPosting.value = false;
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

function attatchVideo() {
  // Skip during SSR
  if (typeof document === "undefined") return;

  const input = document.createElement("input");
  input.type = "file";
  input.accept = "video/*";
  input.multiple = true;

  input.onchange = (event) => {
    const files = event.target.files;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      selectedFiles.value.push(file); // Store actual file
      images.value.push(file);
      fileTypes.value.push("video"); // Track that this is a video
      previews_images.value.push(URL.createObjectURL(file));
    }
  };

  input.click();
  isPopupVisible.value = false;
}

// Remove media item
function removeMedia(index) {
  if (index >= 0 && index < previews_images.value.length) {
    // Revoke the object URL to free memory
    URL.revokeObjectURL(previews_images.value[index]);

    // Remove from all arrays
    previews_images.value.splice(index, 1);
    selectedFiles.value.splice(index, 1);
    fileTypes.value.splice(index, 1);
  }
}

// Clear all media
function clearAllMedia() {
  // Revoke all object URLs to free memory
  previews_images.value.forEach((url) => URL.revokeObjectURL(url));

  // Clear all arrays
  previews_images.value = [];
  selectedFiles.value = [];
  fileTypes.value = [];

  // Clear success message
  lastPostResult.value = null;
}
function openModal(index) {
  currentIndex.value = index;
  showModal.value = true;
}
function closeModal() {
  showModal.value = false;
}
function prevImage() {
  currentIndex.value =
    (currentIndex.value - 1 + previews_images.value.length) %
    previews_images.value.length;
}

function nextImage() {
  currentIndex.value = (currentIndex.value + 1) % previews_images.value.length;
}
function handleKey(e) {
  if (e.key === "ArrowLeft") {
    prevImage();
  } else if (e.key === "ArrowRight") {
    nextImage();
  }
}

onMounted(() => {
  if (typeof window !== "undefined") {
    window.addEventListener("keydown", handleKey);
    loadPages(); // Load Facebook pages when component mounts
  }
});

onBeforeUnmount(() => {
  if (typeof window !== "undefined") {
    window.removeEventListener("keydown", handleKey);
  }
});
// --- Splitter logic ---
const leftWidth = ref(400); // default width of left section
let isResizing = false;

// Popup visibility
const isPopupVisible = ref(false);

// Watch for popup open to set leftWidth to 60% of window width
watch(isPopupVisible, (visible) => {
  if (visible && typeof window !== "undefined") {
    leftWidth.value = Math.floor(window.innerWidth * 0.6);
  }
});

function startResize() {
  if (typeof document === "undefined") return;

  isResizing = true;
  document.addEventListener("mousemove", resize);
  document.addEventListener("mouseup", stopResize);
}

function resize(e) {
  if (isResizing && typeof window !== "undefined") {
    // enforce min and max widths
    if (e.clientX > 200 && e.clientX < window.innerWidth - 200) {
      leftWidth.value = e.clientX;
    }
  }
}

function stopResize() {
  if (typeof document === "undefined") return;

  isResizing = false;
  document.removeEventListener("mousemove", resize);
  document.removeEventListener("mouseup", stopResize);
}
</script>
