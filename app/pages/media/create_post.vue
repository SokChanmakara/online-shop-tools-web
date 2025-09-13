<template>
  <div class="flex w-full h-screen">
    <!-- Create Post Section -->
    <div
      :style="{ width: leftWidth + 'px' }"
      class="p-4 bg-gray-50 overflow-auto"
    >
      <CreatePostPopUp v-if="isPopupVisible" @close="isPopupVisible = false" />

      <!-- Facebook Authentication Status -->
      <div
        v-if="!isLoggedIn"
        class="mb-4 p-4 bg-yellow-100 border border-yellow-400 rounded-lg"
      >
        <p class="text-yellow-800">
          ⚠️ Please log in to access posting features.
        </p>
        <button
          @click="navigateTo('/login')"
          class="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Log In
        </button>
      </div>

      <!-- Facebook Connection Status -->
      <div
        v-if="isLoggedIn && !hasPages && !isLoading"
        class="mb-4 p-4 bg-blue-100 border border-blue-400 rounded-lg"
      >
        <p class="text-blue-800">
          📘 Connect your Facebook account to post to your pages.
        </p>
        <button
          @click="handleFacebookLogin"
          :disabled="isLoading"
          class="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          <span v-if="isLoading">Connecting...</span>
          <span v-else>Connect Facebook</span>
        </button>
      </div>

      <!-- Facebook Page Selection -->
      <div v-if="isLoggedIn && hasPages" class="mb-4">
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Select Facebook Page:
        </label>
        <select
          v-model="selectedPageId"
          @change="onPageChange"
          class="block w-full p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Choose a page...</option>
          <option v-for="page in pages" :key="page.id" :value="page.id">
            {{ page.name }}
          </option>
        </select>
      </div>

      <!-- Loading Pages -->
      <div
        v-if="isLoggedIn && isLoading"
        class="mb-4 p-4 bg-blue-100 border border-blue-400 rounded-lg"
      >
        <p class="text-blue-800">📄 Loading your Facebook pages...</p>
      </div>

      <!-- No Pages Found -->
      <!-- <div v-if="isLoggedIn && !isLoading && !hasPages" class="mb-4 p-4 bg-red-100 border border-red-400 rounded-lg">
        <p class="text-red-800">
          ❌ No Facebook pages found. Make sure you have admin access to at least one Facebook page.
        </p>
        <button 
          @click="loadPages"
          class="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Retry Loading Pages
        </button>
      </div> -->

      <!-- Error Display -->
      <!-- <div v-if="error" class="mb-4 p-4 bg-red-100 border border-red-400 rounded-lg">
        <p class="text-red-800">❌ {{ error }}</p>
        <button 
          @click="clearError"
          class="mt-2 px-2 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
        >
          Dismiss
        </button>
      </div> -->

      <!-- Post Form -->
      <form @submit.prevent="handleSubmit" class="w-full">
        <div class="flex flex-col gap-4">
          <textarea
            v-on:keyup="displayCaption()"
            id="caption"
            v-model="postContent"
            rows="6"
            class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Write your thoughts here..."
            required
          ></textarea>

          <!-- Optional Link -->
          <input
            v-model="postLink"
            type="url"
            class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Add a link (optional)"
          />

          <!-- Image Upload -->
          <!-- <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Upload Images:
            </label>
            <input
              ref="fileInput"
              type="file" 
              multiple
              accept="image/*"
              @change="handleFileUpload"
              class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            /> -->

          <!-- Selected Files Preview -->
          <!-- <div v-if="selectedFiles.length > 0" class="mt-2">
              <p class="text-sm text-gray-600 mb-2">Selected files:</p>
              <div class="flex flex-wrap gap-2">
                <div
                  v-for="(file, index) in selectedFiles"
                  :key="index"
                  class="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-lg text-sm"
                >
                  <span>{{ file.name }}</span>
                  <button
                    type="button"
                    @click="removeFile(index)"
                    class="text-red-500 hover:text-red-700"
                  >
                    ×
                  </button>
                </div>
              </div>
            </div>
          </div> -->

          <!-- Scheduling Options -->
          <div class="mb-4">
            <label class="flex items-center gap-2">
              <input v-model="schedulePost" type="checkbox" class="rounded" />
              <span class="text-sm font-medium text-gray-700"
                >Schedule for later</span
              >
            </label>

            <div v-if="schedulePost" class="mt-2">
              <input
                v-model="scheduledDate"
                type="datetime-local"
                :min="minScheduleDate"
                class="block p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              />
              <p class="text-xs text-gray-500 mt-1">
                Schedule between 10 minutes and 30 days from now
              </p>
            </div>
          </div>

          <div
            class="mb-4 flex items-center justify-between px-8 border-2 border-solid rounded-md"
          >
            <div class="flex gap-4">
              <button
                type="button"
                @click="triggerFileUpload()"
                class="px-4 flex items-center gap-2 py-1 rounded-md hover:bg-slate-200"
              >
                <Icon name="majesticons:image" class="w-6 h-6 text-grey-500" />
              </button>
              <button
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
        </div>

        <!-- Platforms -->
        <div class="flex justify-between">
          <div class="flex gap-2 flex-col">
            <label>
              <input
                v-model="platforms.facebook"
                type="checkbox"
                :disabled="!canPost"
              />
              Facebook
              <span v-if="selectedPage" class="text-sm text-gray-500">
                ({{ selectedPage.name }})
              </span>
            </label>
            <label><input type="checkbox" /> TikTok</label>
            <label><input type="checkbox" /> Instagram</label>
          </div>
        </div>
        
        <div class="mt-8 flex justify-center">
          <button
            type="submit"
            :disabled="!canSubmit"
            :class="[
              'px-[50px] h-[40px] text-white rounded-md',
              canSubmit
                ? 'bg-blue-500 hover:bg-blue-600'
                : 'bg-gray-400 cursor-not-allowed',
            ]"
          >
            <span v-if="isPosting">Posting...</span>
            <span v-else-if="schedulePost">Schedule Post</span>
            <span v-else>Post</span>
          </button>
        </div>
      </form>

      <!-- Success Message -->
      <div
        v-if="lastPostResult"
        class="mt-4 p-4 bg-green-100 border border-green-400 rounded-lg"
      >
        <p class="text-green-800">
          ✅ Successfully posted to Facebook!
          <a
            :href="`https://www.facebook.com/${lastPostResult.id}`"
            target="_blank"
            class="text-blue-600 hover:underline"
          >
            View Post
          </a>
        </p>
      </div>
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
            :src="
              selectedPage
                ? `https://graph.facebook.com/${selectedPage.id}/picture?type=small`
                : images[0]
            "
            :alt="selectedPage ? selectedPage.name : 'No page selected'"
            class="w-10 h-10 rounded-full object-cover"
            @error="handleImageError"
          />
          <div>
            <p v-if="!selectedPage">No Page</p>
            <p v-else class="font-semibold">{{ selectedPage.name }}</p>
            <!-- <div class="flex items-center space-x-1 text-gray-500 text-sm">
              <small>37 m</small>
              <icon name="prime:facebook" class="w-4 h-4"></icon>
            </div> -->
          </div>
        </div>

        <!-- Post text -->
        <div class="my-4">
          <p id="preview-caption"></p>
        </div>

        <!-- Post Images -->
        <!-- Post Images -->
        <div class="mb-4">
          <!-- Case 1: exactly 2 images -->
          <div v-if="images.length === 2" class="w-full flex gap-2">
            <img
              v-for="(img, i) in images"
              :key="i"
              :src="img"
              @click="openModal(i)"
              alt="post image"
              class="w-1/2 h-128 object-cover rounded-lg shadow cursor-pointer"
            />
          </div>

          <!-- Case 2: 1 image -->
          <div
            v-else-if="images.length === 1"
            class="w-full flex items-center justify-center"
          >
            <img
              :src="images[0]"
              @click="openModal(0)"
              alt="post image"
              class="w-full h-128 rounded-lg shadow cursor-pointer"
            />
          </div>

          <!-- Case 3: > 2 images -->
          <div v-else class="w-full flex flex-col items-start gap-4">
            <!-- First image large -->
            <img
              :src="images[0]"
              alt="main post image"
              class="w-full h-128 rounded-lg shadow cursor-pointer object-cover"
              @click="openModal(0)"
            />

            <!-- Remaining images -->
            <div
              class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 w-full mx-auto"
            >
              <div
                v-for="(img, i) in images.slice(1, 5)"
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
                  v-if="i === 3 && images.length > 5"
                  class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg cursor-pointer"
                  @click="openModal(i + 1)"
                >
                  <span class="text-white text-lg font-semibold">
                    +{{ images.length - 5 }}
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
      <button
        class="absolute top-6 right-6 text-white text-2xl"
        @click="closeModal"
      >
        ✕
      </button>
      <img
        :src="images[currentIndex]"
        alt="modal image"
        class="max-h-[90%] max-w-[90%] rounded-lg shadow-lg"
      />
    </div>
  </div>
</template>

<script setup>
import image from "@/assets/images/image.png";
import CreatePostPopUp from "@/components/create_post/Pop-up.vue";
import { ref, watch, computed, onMounted } from "vue";
import { useFacebookPosting } from "@/composables/useFacebookPosting";
import { useAuth } from "@/composables/useAuth";

const images = [image];

const showModal = ref(false);
const currentIndex = ref(0);

// Facebook posting composable
const {
  pages,
  selectedPage,
  isLoading,
  isPosting,
  error,
  lastPostResult,
  canPost,
  hasPages,
  loginWithFacebook,
  loadPages,
  selectPage,
  postToFacebook,
  postPhotoToFacebook,
  clearError,
  initialize,
} = useFacebookPosting();

// Auth composable
const { isLoggedIn } = useAuth();

// Form data
const postContent = ref("");
const postLink = ref("");
const selectedFiles = ref([]);
const selectedPageId = ref("");
const schedulePost = ref(false);
const scheduledDate = ref("");
const platforms = ref({
  facebook: true,
  tiktok: false,
  instagram: false,
});

// File input reference
const fileInput = ref(null);

// Computed properties
const canSubmit = computed(() => {
  const hasContent = postContent.value.trim().length > 0;
  const hasPlatformSelected =
    platforms.value.facebook ||
    platforms.value.tiktok ||
    platforms.value.instagram;
  const facebookReady =
    !platforms.value.facebook || (platforms.value.facebook && canPost.value);

  return hasContent && hasPlatformSelected && facebookReady && !isPosting.value;
});

const minScheduleDate = computed(() => {
  const now = new Date();
  now.setMinutes(now.getMinutes() + 10); // Minimum 10 minutes from now
  return now.toISOString().slice(0, 16); // Format for datetime-local input
});

// Modal functions
function openModal(index) {
  currentIndex.value = index;
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
}

// Handle image loading errors
function handleImageError(event) {
  console.log("Failed to load page image, falling back to default");
  event.target.src = images[0];
}

// File handling
function handleFileUpload(event) {
  const files = Array.from(event.target.files || []);
  selectedFiles.value = [...selectedFiles.value, ...files];
}

function removeFile(index) {
  selectedFiles.value.splice(index, 1);
}

function triggerFileUpload() {
  fileInput.value?.click();
  console.log("triggered file upload");
}

// Page selection
function onPageChange() {
  const page = pages.value.find((p) => p.id === selectedPageId.value);
  if (page) {
    selectPage(page);
  }
}
// Display input caption
function displayCaption() {
  let input = document.querySelector("#caption").value;
  document.querySelector("#preview-caption").innerText = input;
  console.log(input);
}
// Facebook login handler
async function handleFacebookLogin() {
  try {
    await loginWithFacebook();
    // Pages will be loaded automatically after successful login
  } catch (err) {
    console.error("Facebook login failed:", err);
    // Error is displayed through the composable
  }
}

// Form submission
async function handleSubmit() {
  try {
    if (!postContent.value.trim()) {
      throw new Error("Post content is required");
    }

    // Prepare post data
    const postData = {
      message: postContent.value.trim(),
      published: !schedulePost.value,
    };

    // Add optional fields
    if (postLink.value.trim()) {
      postData.link = postLink.value.trim();
    }

    if (schedulePost.value && scheduledDate.value) {
      const scheduleTime = new Date(scheduledDate.value);
      postData.scheduled_publish_time = Math.floor(
        scheduleTime.getTime() / 1000
      ).toString();
    }

    // Post to Facebook if selected
    if (platforms.value.facebook && canPost.value) {
      if (selectedFiles.value.length > 0) {
        // Post with images
        for (const file of selectedFiles.value) {
          await postPhotoToFacebook({
            file: file,
            caption: postContent.value.trim(),
            published: !schedulePost.value,
            scheduled_publish_time: postData.scheduled_publish_time,
          });
        }
      } else {
        // Text post
        await postToFacebook(postData);
      }
    }

    // Reset form on success
    resetForm();
  } catch (err) {
    console.error("❌ Post submission failed:", err);
    // Error is handled by the composable and displayed in the UI
  }
}

// Reset form
function resetForm() {
  postContent.value = "";
  postLink.value = "";
  selectedFiles.value = [];
  schedulePost.value = false;
  scheduledDate.value = "";
  if (fileInput.value) {
    fileInput.value.value = "";
  }
}

// --- Splitter logic ---
const leftWidth = ref(400); // default width of left section
let isResizing = false;

// Popup visibility
const isPopupVisible = ref(false);

// Watch for popup open to set leftWidth to 60% of window width
watch(isPopupVisible, (visible) => {
  if (visible) {
    leftWidth.value = Math.floor(window.innerWidth * 0.6);
  }
});

// Watch for page selection changes
watch(selectedPageId, (newPageId) => {
  if (newPageId) {
    onPageChange();
  }
});

function startResize() {
  isResizing = true;
  document.addEventListener("mousemove", resize);
  document.addEventListener("mouseup", stopResize);
}

function resize(e) {
  if (isResizing) {
    // enforce min and max widths
    if (e.clientX > 200 && e.clientX < window.innerWidth - 200) {
      leftWidth.value = e.clientX;
    }
  }
}

function stopResize() {
  isResizing = false;
  document.removeEventListener("mousemove", resize);
  document.removeEventListener("mouseup", stopResize);
}

// Initialize Facebook posting when component mounts
onMounted(async () => {
  if (isLoggedIn.value) {
    await initialize();

    // Auto-select first page if only one exists
    if (pages.value.length === 1 && pages.value[0]) {
      selectedPageId.value = pages.value[0].id;
    }
  }
});
</script>
