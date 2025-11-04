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
          <div v-if="previews_images.length === 2" class="w-full flex gap-3">
            <div
              v-for="(media, i) in previews_images"
              :key="i"
              class="relative flex-1 group overflow-hidden rounded-xl bg-gray-50"
            >
              <!-- Image preview -->
              <img
                v-if="fileTypes[i] === 'image'"
                :src="media"
                @click="openModal(i)"
                alt="post image"
                class="w-full h-auto min-h-[200px] max-h-[400px] object-contain shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer transform group-hover:scale-[1.02]"
              />
              <!-- Video preview -->
              <video
                v-else-if="fileTypes[i] === 'video'"
                :src="media"
                @click="openModal(i)"
                class="w-full h-auto min-h-[200px] max-h-[400px] object-contain shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer bg-gray-900"
                controls
                preload="metadata"
              >
                Your browser does not support the video tag.
              </video>
              <button
                @click="removeMedia(i)"
                class="absolute top-3 right-3 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-lg hover:bg-red-600 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
              >
                ×
              </button>
            </div>
          </div>

          <!-- Case 2: 1 image -->
          <div
            v-else-if="previews_images.length === 1"
            class="relative group max-w-full"
          >
            <!-- Image preview -->
            <img
              v-if="fileTypes[0] === 'image'"
              :src="previews_images[0]"
              @click="openModal(0)"
              alt="post image"
              class="w-full h-auto max-h-[600px] object-contain rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer transform group-hover:scale-[1.01] bg-gradient-to-br from-gray-50 to-gray-100"
            />

            <!-- Video preview -->
            <video
              v-else-if="fileTypes[0] === 'video'"
              :src="previews_images[0]"
              @click="openModal(0)"
              class="w-full h-auto max-h-[600px] rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer bg-gray-900"
              controls
              preload="metadata"
            >
              Your browser does not support the video tag.
            </video>

            <!-- Remove button -->
            <button
              @click="removeMedia(0)"
              class="absolute top-3 right-3 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-lg hover:bg-red-600 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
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
              class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full mx-auto"
            >
              <div
                v-for="(media, i) in previews_images.slice(0, 8)"
                :key="i"
                class="relative group aspect-square"
              >
                <!-- Image preview -->
                <img
                  v-if="fileTypes[i] === 'image'"
                  :src="media"
                  alt="post image"
                  class="w-full h-full object-cover rounded-xl shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer transform group-hover:scale-105"
                  @click="openModal(i)"
                />
                <!-- Video preview -->
                <video
                  v-else-if="fileTypes[i] === 'video'"
                  :src="media"
                  class="w-full h-full object-cover rounded-xl shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer"
                  @click="openModal(i)"
                  preload="metadata"
                  muted
                >
                  Your browser does not support the video tag.
                </video>

                <!-- Remove button -->
                <button
                  type="button"
                  @click="removeMedia(i)"
                  class="absolute top-2 right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-base hover:bg-red-600 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
                >
                  ×
                </button>

                <!-- Video play icon overlay for videos in grid -->
                <div
                  v-if="fileTypes[i] === 'video'"
                  class="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                  <div class="bg-black bg-opacity-60 rounded-full p-3 group-hover:bg-opacity-75 transition-all duration-200">
                    <Icon name="majesticons:play" class="w-8 h-8 text-white" />
                  </div>
                </div>

                <!-- Overlay if more remain -->
                <div
                  v-if="i === 7 && previews_images.length > 8"
                  class="absolute inset-0 bg-gradient-to-br from-black/70 to-black/50 flex items-center justify-center rounded-xl cursor-pointer backdrop-blur-sm group-hover:from-black/80 group-hover:to-black/60 transition-all duration-300"
                  @click="openModal(i)"
                >
                  <span class="text-white text-2xl font-bold">
                    +{{ previews_images.length - 8 }}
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

        <MediaFacebookCheckbox v-model:selected-pages="selectedPages"/>
        <MediaSocialCheckbox icon="uil:instagram" title="Instagram" :disabled="true" />
        <MediaSocialCheckbox icon="uil:youtube" title="Tiktok" :disabled="true" />
        <MediaTelegramCheckbox ref="telegramCheckboxRef" v-model:selected-chats="selectedTelegramChats"/>
      </form>
      <div class="flex justify-center mt-10">
        <!-- Right: Post button -->
        <button
          type="button"
          class="bg-blue-500 px-[50px] h-[40px] text-white rounded-md disabled:bg-gray-400 disabled:cursor-not-allowed"
          @click="postToAll"
          :disabled="isPosting"
        >
          <span v-if="isPosting"> Posting... </span>
          <span v-else-if="totalSelectedPlatforms === 0"> Post </span>
          <span v-else-if="totalSelectedPlatforms === 1"> 
            Post to 1 {{ getSinglePlatformName() }}
          </span>
          <span v-else> Post to {{ totalSelectedPlatforms }} platforms </span>
        </button>

        
      </div>
      <!-- <MediaTelegramCheckbox/> -->

      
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
                <span v-if="isLoading" class="text-gray-400 animate-pulse">Loading...</span>
                <span v-else>{{ getPageName(pageId) }}</span>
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
            <div v-if="previews_images.length === 2" class="w-full flex gap-3">
              <div v-for="(media, i) in previews_images" :key="i" class="flex-1 group relative overflow-hidden rounded-lg bg-gray-50">
                <!-- Image preview -->
                <img
                  v-if="fileTypes[i] === 'image'"
                  :src="media"
                  @click="openModal(i)"
                  alt="post image"
                  class="w-full h-auto min-h-[150px] max-h-[350px] object-contain shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer transform group-hover:scale-[1.02]"
                />
                <!-- Video preview -->
                <video
                  v-else-if="fileTypes[i] === 'video'"
                  :src="media"
                  @click="openModal(i)"
                  class="w-full h-auto min-h-[150px] max-h-[350px] object-contain shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer bg-gray-900"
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
              class="w-full flex items-center justify-center group"
            >
              <!-- Image preview -->
              <img
                v-if="fileTypes[0] === 'image'"
                :src="previews_images[0]"
                @click="openModal(0)"
                alt="post image"
                class="w-full max-h-[500px] rounded-lg shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer object-contain transform group-hover:scale-[1.01] bg-gray-50"
              />
              <!-- Video preview -->
              <video
                v-else-if="fileTypes[0] === 'video'"
                :src="previews_images[0]"
                @click="openModal(0)"
                class="w-full max-h-[500px] rounded-lg shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer bg-gray-900"
                controls
                preload="metadata"
              >
                Your browser does not support the video tag.
              </video>
            </div>

            <!-- Case 3: > 2 images -->
            <div v-else class="w-full flex flex-col items-start gap-3">
              <!-- Grid of images -->
              <div class="grid grid-cols-2 md:grid-cols-3 gap-2 w-full">
                <div
                  v-for="(media, i) in previews_images.slice(0, 6)"
                  :key="i"
                  class="relative group aspect-square"
                >
                  <!-- Image preview -->
                  <img
                    v-if="fileTypes[i] === 'image'"
                    :src="media"
                    alt="post image"
                    class="w-full h-full object-cover rounded-lg shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer transform group-hover:scale-105"
                    @click="openModal(i)"
                  />
                  <!-- Video preview -->
                  <video
                    v-else-if="fileTypes[i] === 'video'"
                    :src="media"
                    class="w-full h-full object-cover rounded-lg shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer"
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
                    <div class="bg-black bg-opacity-60 rounded-full p-2 group-hover:bg-opacity-75 transition-all duration-200">
                      <Icon
                        name="majesticons:play"
                        class="w-5 h-5 text-white"
                      />
                    </div>
                  </div>

                  <!-- Overlay if more remain -->
                  <div
                    v-if="i === 5 && previews_images.length > 6"
                    class="absolute inset-0 bg-gradient-to-br from-black/70 to-black/50 flex items-center justify-center rounded-lg cursor-pointer backdrop-blur-sm group-hover:from-black/80 group-hover:to-black/60 transition-all duration-300"
                    @click="openModal(i)"
                  >
                    <span class="text-white text-lg font-bold">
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
import { ref, watch, computed, onMounted, onBeforeUnmount } from "vue";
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

const mediaStore = useMediaStore()

watch(postMessage, (newMessage, oldMessage) => {
  mediaStore.activeText = newMessage;
})


function showPopup(message, title = "Notification") {
  popupMessage.value = message;
  popupTitle.value = title;
  popupVisible.value = true;
}

const attatchimage = () => {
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
      // store to mediaStore to use in the TelegramCheckbox components
      mediaStore.selectedPhotos.push(file)
      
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
const {pages, selectedPages, isLoading, error, loadPages} = useFacebookPages();

// Telegram chats management
const selectedTelegramChats = ref([]);
const telegramCheckboxRef = ref(null);

// Calculate total selected platforms
const totalSelectedPlatforms = computed(() => {
  let count = 0;
  if (selectedPages.value.length > 0) count += selectedPages.value.length;
  if (selectedTelegramChats.value.length > 0) count += selectedTelegramChats.value.length;
  return count;
});

// Get single platform name
const getSinglePlatformName = () => {
  if (selectedPages.value.length === 1) return 'Facebook page';
  if (selectedTelegramChats.value.length === 1) return 'Telegram chat';
  return 'platform';
};

// Load pages when component mounts
onMounted(async () => {
  await loadPages();
});

const handleImageError = (event) => {
  event.target.style.display = "none";
};

// Helper function to get page name by ID
function getPageName(pageId) {
  if (!pages.value || pages.value.length === 0) {
    return `Loading...`;
  }
  
  const page = pages.value.find((p) => p.id === pageId);
  return page?.name || `Page ${pageId}`;
}


// Post to all selected platforms (Facebook + Telegram)
async function postToAll() {
  if (typeof window === "undefined") return;

  try {
    isPosting.value = true;
    lastPostResult.value = null;

    // Validate inputs
    if (selectedPages.value.length === 0 && selectedTelegramChats.value.length === 0) {
      showPopup("Please select at least one platform to post to.");
      return;
    }

    if (!postMessage.value.trim() && selectedFiles.value.length === 0) {
      showPopup("Please add some content to your post (text or media).");
      return;
    }

    let allResults = [];
    let allErrors = [];

    // Post to Facebook if pages are selected
    if (selectedPages.value.length > 0) {
      try {
        const facebookResults = await postToSelectedPages();
        if (facebookResults) {
          allResults.push(...(facebookResults.successfulPosts || []));
          allErrors.push(...(facebookResults.failedPosts || []));
        }
      } catch (err) {
        console.error("Error posting to Facebook:", err);
        allErrors.push({ platform: "Facebook", error: err.message });
      }
    }

    // Post to Telegram if chats are selected
    if (selectedTelegramChats.value.length > 0 && telegramCheckboxRef.value) {
      try {
        await telegramCheckboxRef.value.postToTelegram();
        allResults.push({ platform: "Telegram", count: selectedTelegramChats.value.length });
      } catch (err) {
        console.error("Error posting to Telegram:", err);
        allErrors.push({ platform: "Telegram", error: err.message });
      }
    }

    // Show results
    if (allResults.length > 0 && allErrors.length === 0) {
      const totalPosts = allResults.reduce((sum, r) => sum + (r.count || 1), 0);
      showPopup(`Successfully posted to ${totalPosts} platforms!`, "Success");
      
      // Clear form after successful posting
      postMessage.value = "";
      selectedFiles.value = [];
      previews_images.value = [];
      fileTypes.value = [];
      selectedPages.value = [];
      selectedTelegramChats.value = [];
    } else if (allResults.length > 0 && allErrors.length > 0) {
      showPopup(`Posted to some platforms. ${allErrors.length} failed.`, "Partial Success");
    } else if (allErrors.length > 0) {
      showPopup(`Failed to post to all platforms.`, "Error");
    }

  } catch (err) {
    console.error("Error posting:", err);
    showPopup(`Error posting: ${err.message}`);
  } finally {
    isPosting.value = false;
  }
}

// Post to selected Facebook pages (returns results for unified handling)
async function postToSelectedPages() {
  if (typeof window === "undefined") return null;

  try {
    const user_token = FacebookAuthService.getToken();
    if (!user_token) {
      throw new Error("Please log in to Facebook first.");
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
          lastPostResult.value = {
            ...postResult,
            totalPosts: successfulPosts.length,
            allResults: successfulPosts,
          };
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

    return { successfulPosts, failedPosts };
  } catch (err) {
    console.error("Error posting to Facebook pages:", err);
    throw err;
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
      mediaStore.selectedVideos.push(file);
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

    const file = selectedFiles.value[index]
    mediaStore.removeMedia(index, file); // remove telegram media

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
  mediaStore.clearAllMedia();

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

const {data: rawMessage} = useFetch("/api/analyzed-messages")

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
