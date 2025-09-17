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
              v-for="(img, i) in previews_images"
              :key="i"
              class="relative w-1/2"
            >
              <img
                :src="img"
                @click="openModal(i)"
                alt="post image"
                class="w-full h-128 object-cover rounded-lg shadow cursor-pointer"
              />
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
            class="w-full flex items-center justify-center relative"
          >
            <img
              :src="previews_images[0]"
              @click="openModal(0)"
              alt="post image"
              class="w-full h-128 rounded-lg shadow cursor-pointer"
            />
            <button
              @click="removeMedia(0)"
              class="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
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
                v-for="(img, i) in previews_images.slice(1, 5)"
                :key="i"
                class="relative"
              >
                <img
                  :src="img"
                  alt="post image"
                  class="w-full h-40 object-cover rounded-lg shadow cursor-pointer"
                  @click="openModal(i + 1)"
                />

                <!-- Remove button -->
                <button
                  type="button"
                  @click="removeMedia(i + 1)"
                  class="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                >
                  ×
                </button>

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
          class="mb-4 flex items-center justify-between px-8 border-2 border-solid rounded-md"
        >
          <button
            @click="isPopupVisible = true"
            class="w-full mr-8 h-full py-2 text-start pl-10"
            type="button"
            id="popup"
          ></button>

          <div class="flex gap-4">
            <button
              @click="attatchimage()"
              class="px-4 flex items-center gap-2 py-1 rounded-md hover:bg-slate-200"
              type="button"
            >
              <Icon name="majesticons:image" class="w-6 h-6 text-grey-500" />
            </button>
            <button
              @click="attatchVideo()"
              class="px-4 flex items-center gap-2 py-1 rounded-md hover:bg-slate-200"
              type="button"
            >
              <Icon
                name="majesticons:video-plus"
                class="w-6 h-6 text-grey-500"
              />
            </button>
          </div>
        </div>

        <div class="flex justify-between">
          <!-- Left: Parent + child checkboxes -->
          <div class="flex flex-col gap-2">
            <!-- Parent Checkbox -->
            <label class="flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                :checked="allSelected"
                :indeterminate.prop="isIndeterminate"
                @change="toggleAllFacebookPages"
              />
              Facebook
            </label>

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
            </div>

            <!-- Optional static checkboxes for other platforms -->
            <label class="flex items-center gap-2 font-medium">
              <input type="checkbox" /> TikTok
            </label>
            <label class="flex items-center gap-2 font-medium">
              <input type="checkbox" /> Instagram
            </label>
          </div>

          <!-- Right: Post button -->
          <button
            type="button"
            class="bg-blue-500 px-[50px] h-[40px] text-white rounded-md disabled:bg-gray-400 disabled:cursor-not-allowed"
            @click="postToSelectedPages"
            :disabled="isPosting"
          >
            {{ isPosting ? "Posting..." : "Post" }}
          </button>
        </div>
      </form>
    </div>

    <!-- Splitter bar -->
    <div
      class="w-1 cursor-col-resize bg-gray-300 hover:bg-gray-400"
      @mousedown="startResize"
    ></div>

    <!-- Posts Section -->
    <div class="flex-1 overflow-auto p-4 bg-white mb-4">
      <div class="p-4 bg-white rounded-lg shadow">
        <!-- User Info -->
        <div class="flex items-center space-x-2">
          <img
            v-if="selectedPage"
            :src="`https://graph.facebook.com/${selectedPage.id}/picture?type=small`"
            :alt="selectedPage.name"
            class="w-10 h-10 rounded-full object-cover"
            @error="handleImageError"
          />
          <Icon
            v-else
            name="line-md:account-alert"
            class="w-8 h-8 text-gray-400"
          />

          <div>
            <p class="font-semibold">Khun Meas</p>
            <div class="flex items-center space-x-1 text-gray-500 text-sm">
              <small>37 m</small>
              <icon name="prime:facebook" class="w-4 h-4"></icon>
            </div>
          </div>
        </div>

        <!-- Post text -->
        <div class="my-4">
          <p class="whitespace-pre-wrap">{{ postMessage }}</p>
        </div>

        <!-- Post Images -->
        <div class="mb-4">
          <!-- Case 1: exactly 2 images -->
          <div v-if="previews_images.length === 2" class="w-full flex gap-2">
            <img
              v-for="(img, i) in previews_images"
              :key="i"
              :src="img"
              @click="openModal(i)"
              alt="post image"
              class="w-1/2 h-128 object-cover rounded-lg shadow cursor-pointer"
            />
          </div>

          <!-- Case 2: 1 image -->
          <div
            v-else-if="previews_images.length === 1"
            class="w-full flex items-center justify-center"
          >
            <img
              :src="previews_images[0]"
              @click="openModal(0)"
              alt="post image"
              class="w-full h-128 rounded-lg shadow cursor-pointer"
            />
          </div>

          <!-- Case 3: > 2 images -->
          <div v-else class="w-full flex flex-col items-start gap-4">
            <!-- First image large -->
            <!-- <img
              :src="previews_images[0]"
              alt="main post image"
              class="w-full h-128 rounded-lg shadow cursor-pointer object-cover"
              @click="openModal(0)"
            /> -->

            <!-- Remaining images -->
            <div
              class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 w-full mx-auto"
            >
              <div
                v-for="(img, i) in previews_images.slice(1, 5)"
                :key="i"
                class="relative"
              >
                <img
                  :src="img"
                  alt="post image"
                  class="w-full h-40 object-cover rounded-lg shadow cursor-pointer"
                  @click="openModal(i + 1)"
                />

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

      <!-- Image -->
      <img
        :src="previews_images[currentIndex]"
        alt="modal image"
        class="max-h-[90%] max-w-[90%] rounded-lg shadow-lg"
      />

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

const images = ref([]);
const previews_images = ref([]);
const selectedFiles = ref([]); // Store actual file objects
const postMessage = ref(""); // Store the post message
const showModal = ref(false);
const currentIndex = ref(0);
const isPosting = ref(false); // Loading state for posting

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

// Post to selected pages
async function postToSelectedPages() {
  if (typeof window === "undefined") return;

  try {
    isPosting.value = true;

    // Validate inputs
    if (selectedPages.value.length === 0) {
      alert("Please select at least one Facebook page to post to.");
      return;
    }

    if (!postMessage.value.trim() && selectedFiles.value.length === 0) {
      alert("Please add some content to your post (text or media).");
      return;
    }

    const user_token = FacebookAuthService.getToken();
    if (!user_token) {
      alert("Please log in to Facebook first.");
      return;
    }

    const pagesData = await FacebookPostingService.getPages(user_token);

    // Filter pages based on selected page IDs
    const selectedPagesData = pagesData.filter((page) =>
      selectedPages.value.includes(page.id)
    );

    console.log("Posting to pages:", selectedPagesData);

    // Process each selected page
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

        console.log(`Successfully posted to ${page.name}:`, postResult);
      } catch (pageError) {
        console.error(`Failed to post to ${page.name}:`, pageError);
        alert(`Failed to post to ${page.name}: ${pageError.message}`);
      }
    }

    // Clear form after successful posting
    postMessage.value = "";
    selectedFiles.value = [];
    previews_images.value = [];
    selectedPages.value = [];

    alert("Posts have been published successfully!");
  } catch (err) {
    console.error("Error posting to pages:", err);
    alert(`Error posting: ${err.message}`);
  } finally {
    isPosting.value = false;
  }
}

// Load Facebook pages
async function loadPages() {
  // Skip during SSR
  if (typeof window === "undefined") return;
  try {
    isLoading.value = true;
    error.value = null;

    const token = FacebookAuthService.getToken();
    if (!token) {
      throw new Error("No Facebook token found. Please login first.");
    }

    const response = await FacebookPostingService.getPages(token);
    pages.value = response || [];
    console.log("Loaded pages:", pages.value);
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

    // Remove from both arrays
    previews_images.value.splice(index, 1);
    selectedFiles.value.splice(index, 1);
  }
}

// Clear all media
function clearAllMedia() {
  // Revoke all object URLs to free memory
  previews_images.value.forEach((url) => URL.revokeObjectURL(url));

  // Clear both arrays
  previews_images.value = [];
  selectedFiles.value = [];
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
