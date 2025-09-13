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
        v-if="!isAuthenticated"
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
        v-if="isAuthenticated && !hasPages && !isLoading"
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
      <div v-if="isAuthenticated && hasPages" class="mb-4">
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
        v-if="isAuthenticated && isLoading"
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

      <!-- File Validation Error Display -->
      <!-- <div v-if="fileValidationError" class="mb-4 p-4 bg-orange-100 border border-orange-400 rounded-lg">
        <p class="text-orange-800">⚠️ File Validation Error:</p>
        <p class="text-orange-700 text-sm mt-1">{{ fileValidationError }}</p>
        <button 
          @click="clearFileValidationError"
          class="mt-2 px-2 py-1 bg-orange-600 text-white rounded text-sm hover:bg-orange-700"
        >
          Dismiss
        </button>
      </div> -->

      <!-- Post Form -->
      <form @submit.prevent="handleSubmit" class="w-full">
        <div class="flex flex-col gap-4">
          <textarea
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
            <!-- Hidden file input -->
            <input
              ref="fileInput"
              type="file"
              multiple
              accept="image/*,video/mp4,video/mov,video/avi,.pdf"
              @change="handleFileUpload"
              class="hidden"
            />

            <div class="flex gap-4">
              <button
                type="button"
                @click="triggerFileUpload"
                class="px-4 flex items-center gap-2 py-1 rounded-md hover:bg-slate-200"
                title="Upload images (max 100MB, JPEG/PNG/GIF/WebP)"
              >
                <Icon name="majesticons:image" class="w-6 h-6 text-grey-500" />
              </button>
              <button
                class="px-4 flex items-center gap-2 py-1 rounded-md hover:bg-slate-200"
                type="button"
                @click="triggerVideoUpload"
                title="Upload videos (max 4GB, MP4/MOV/AVI/WebM)"
              >
                <Icon
                  name="majesticons:video-plus"
                  class="w-6 h-6 text-grey-500"
                />
              </button>
            </div>

            <!-- Hidden video input -->
            <input
              ref="videoInput"
              type="file"
              multiple
              accept="video/mp4,video/mov,video/avi,video/webm"
              @change="handleVideoUpload"
              class="hidden"
            />
          </div>

          <!-- File Upload Guidelines -->
          <!-- <div class="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 class="text-sm font-medium text-blue-800 mb-2">📋 File Upload Guidelines</h4>
            <div class="text-xs text-blue-700 space-y-1">
              <p><strong>Videos:</strong> Max 4GB • Duration: 1s-2hrs • Resolution: 120x120 to 8192x8192</p>
              <p><strong>Recommended:</strong> MP4 format, H.264 codec, AAC audio, 16:9 or 9:16 aspect ratio</p>
              <p><strong>Images:</strong> Max 100MB • Formats: JPEG, PNG, GIF, WebP</p>
              <p class="text-blue-600">💡 For best results, use MP4 format with H.264 video codec and AAC audio codec</p>
              <p class="text-orange-600 text-xs">⚠️ Avoid extreme aspect ratios, corrupted files, or unusual codecs</p>
            </div>
          </div> -->

          <!-- Video Conversion Help -->
          <!-- <div v-if="selectedFiles.some(f => f.type.startsWith('video/'))" class="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <h4 class="text-sm font-medium text-amber-800 mb-2">🔧 Video Upload Issues?</h4>
            <div class="text-xs text-amber-700 space-y-1">
              <p><strong>If your video fails to upload:</strong></p>
              <p>• Convert to MP4 format using tools like <a href="https://handbrake.fr/" target="_blank" class="underline">HandBrake</a> or <a href="https://ffmpeg.org/" target="_blank" class="underline">FFmpeg</a></p>
              <p>• Use H.264 video codec and AAC audio codec</p>
              <p>• Keep aspect ratio between 16:9 and 9:16</p>
              <p>• Reduce file size if over 1GB</p>
              <p class="text-amber-600">💡 Many upload failures are due to codec incompatibility, not file size</p>
            </div>
          </div> -->

          <!-- Selected Files Preview -->
          <div v-if="selectedFiles.length > 0" class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Selected Files ({{ selectedFiles.length }}):
            </label>
            <div class="flex flex-wrap gap-2">
              <div
                v-for="(file, index) in selectedFiles"
                :key="index"
                class="relative group"
              >
                <!-- Image preview -->
                <img
                  v-if="!isVideoFile(file)"
                  :src="getFilePreview(file)"
                  :alt="file.name"
                  class="w-20 h-20 object-cover rounded-lg border"
                />
                <!-- Video preview -->
                <div
                  v-else
                  class="w-20 h-20 bg-gray-200 rounded-lg border flex items-center justify-center"
                >
                  <Icon
                    name="majesticons:video"
                    class="w-8 h-8 text-gray-500"
                  />
                </div>

                <button
                  type="button"
                  @click="removeFile(index)"
                  class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
                >
                  ×
                </button>
                <div
                  class="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 rounded-b-lg truncate"
                >
                  {{ file.name }}
                </div>
              </div>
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
          <!-- <img
            :src="
              selectedPage
                ? `https://graph.facebook.com/${selectedPage.id}/picture?type=small`
                : images[0]
            "
            :alt="selectedPage ? selectedPage.name : 'No page selected'"
            class="w-10 h-10 rounded-full object-cover"
            @error="handleImageError"
          /> -->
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
            <p v-if="!selectedPage">Please Connect to Your Page</p>
            <p v-else class="font-semibold">{{ selectedPage.name }}</p>
            <!-- <div class="flex items-center space-x-1 text-gray-500 text-sm">
              <small>37 m</small>
              <icon name="prime:facebook" class="w-4 h-4"></icon>
            </div> -->
          </div>
        </div>

        <!-- Post text -->
        <div class="my-4">
          <p class="whitespace-pre-wrap">{{ postContent }}</p>
        </div>

        <!-- Post Files -->
        <div v-if="selectedFiles.length > 0" class="mb-4">
          <!-- Case 1: exactly 2 files -->
          <div v-if="selectedFiles.length === 2" class="w-full flex gap-2">
            <div
              v-for="(file, i) in selectedFiles"
              :key="i"
              class="w-1/2 cursor-pointer"
              @click="openModal(i)"
            >
              <img
                v-if="!isVideoFile(file)"
                :src="getFilePreview(file)"
                alt="post image"
                class="w-full h-auto object-cover rounded-lg shadow"
              />
              <div
                v-else
                class="w-full relative rounded-lg shadow overflow-hidden"
              >
                <video
                  :src="getFilePreview(file)"
                  class="w-full h-auto object-cover"
                  preload="metadata"
                >
                  Your browser does not support the video tag.
                </video>
                <div
                  class="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20"
                >
                  <Icon name="majesticons:play" class="w-8 h-8 text-white" />
                </div>
                <div
                  class="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 truncate"
                >
                  {{ file.name }}
                </div>
              </div>
            </div>
          </div>

          <!-- Case 2: 1 file -->
          <div
            v-else-if="selectedFiles.length === 1"
            class="w-full flex items-center justify-center cursor-pointer"
            @click="openModal(0)"
          >
            <img
              v-if="!isVideoFile(selectedFiles[0])"
              :src="getFilePreview(selectedFiles[0])"
              alt="post image"
              class="w-full h-auto object-cover rounded-lg shadow"
            />
            <div
              v-else
              class="w-full relative rounded-lg shadow overflow-hidden"
            >
              <video
                :src="getFilePreview(selectedFiles[0])"
                class="w-full h-auto object-cover"
                controls
                preload="metadata"
              >
                Your browser does not support the video tag.
              </video>
              <div
                class="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-sm p-2"
              >
                {{ selectedFiles[0].name }}
              </div>
            </div>
          </div>

          <!-- Case 3: > 2 files -->
          <div v-else class="w-full flex flex-col items-start gap-4">
            <!-- First file large -->
            <div
              class="w-full h-48 rounded-lg shadow cursor-pointer"
              @click="openModal(0)"
            >
              <img
                v-if="!isVideoFile(selectedFiles[0])"
                :src="getFilePreview(selectedFiles[0])"
                alt="main post image"
                class="w-full h-full rounded-lg object-cover"
              />
              <div
                v-else
                class="w-full h-full relative rounded-lg overflow-hidden"
              >
                <video
                  :src="getFilePreview(selectedFiles[0])"
                  class="w-full h-full object-cover"
                  preload="metadata"
                >
                  Your browser does not support the video tag.
                </video>
                <div
                  class="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20"
                >
                  <Icon name="majesticons:play" class="w-12 h-12 text-white" />
                </div>
                <div
                  class="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-sm p-2"
                >
                  {{ selectedFiles[0].name }}
                </div>
              </div>
            </div>

            <!-- Remaining files -->
            <div
              class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 w-full mx-auto"
            >
              <div
                v-for="(file, i) in selectedFiles.slice(1, 5)"
                :key="i"
                class="relative cursor-pointer"
                @click="openModal(i + 1)"
              >
                <img
                  v-if="!isVideoFile(file)"
                  :src="getFilePreview(file)"
                  alt="post image"
                  class="w-full h-20 object-cover rounded-lg shadow"
                />
                <div
                  v-else
                  class="w-full h-20 relative rounded-lg shadow overflow-hidden"
                >
                  <video
                    :src="getFilePreview(file)"
                    class="w-full h-full object-cover"
                    preload="metadata"
                  >
                    Your browser does not support the video tag.
                  </video>
                  <div
                    class="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20"
                  >
                    <Icon name="majesticons:play" class="w-4 h-4 text-white" />
                  </div>
                </div>

                <!-- Overlay if more remain -->
                <div
                  v-if="i === 3 && selectedFiles.length > 5"
                  class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg"
                >
                  <span class="text-white text-lg font-semibold">
                    +{{ selectedFiles.length - 5 }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal for All Images and Videos -->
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
        v-if="
          selectedFiles.length > 0 && !isVideoFile(selectedFiles[currentIndex])
        "
        :src="getFilePreview(selectedFiles[currentIndex])"
        alt="modal image"
        class="max-h-[90%] max-w-[90%] rounded-lg shadow-lg"
      />
      <video
        v-else-if="
          selectedFiles.length > 0 && isVideoFile(selectedFiles[currentIndex])
        "
        :src="getFilePreview(selectedFiles[currentIndex])"
        controls
        class="max-h-[90%] max-w-[90%] rounded-lg shadow-lg"
      >
        Your browser does not support the video tag.
      </video>
      <img
        v-else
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
import { ref, watch, computed, onMounted, onUnmounted } from "vue";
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
  postVideoToFacebook,
  postWithFile,
  clearError,
  initialize,
} = useFacebookPosting();

// Auth composable
const { isLoggedIn, hasFacebookToken } = useAuth();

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

// File preview URLs cache to prevent video reloading
const filePreviewUrls = ref(new Map());

// File input reference
// File refs
const fileInput = ref(null);
const videoInput = ref(null);

// Local error state for file validation
const fileValidationError = ref(null);

// Clear file validation error
function clearFileValidationError() {
  fileValidationError.value = null;
}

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

const isAuthenticated = computed(() => isLoggedIn.value || hasFacebookToken.value);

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

// File validation constants
const MAX_VIDEO_SIZE = 4 * 1024 * 1024 * 1024; // 4GB for Facebook
const MAX_IMAGE_SIZE = 100 * 1024 * 1024; // 100MB for images
const SUPPORTED_VIDEO_FORMATS = [
  "video/mp4",
  "video/mov",
  "video/avi",
  "video/webm",
  "video/quicktime",
];
const SUPPORTED_IMAGE_FORMATS = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
];

// Enhanced video validation
async function validateVideoFile(file) {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    const errors = [];
    const warnings = [];

    video.onloadedmetadata = () => {
      // Check video duration (Facebook has limits)
      if (video.duration > 7200) {
        // 2 hours max
        errors.push(
          `Video "${file.name}" is too long. Maximum duration is 2 hours.`
        );
      }

      if (video.duration < 1) {
        // At least 1 second
        errors.push(
          `Video "${file.name}" is too short. Minimum duration is 1 second.`
        );
      }

      // Check resolution
      if (video.videoWidth > 8192 || video.videoHeight > 8192) {
        errors.push(
          `Video "${file.name}" resolution is too high. Maximum is 8192x8192.`
        );
      }

      if (video.videoWidth < 120 || video.videoHeight < 120) {
        errors.push(
          `Video "${file.name}" resolution is too low. Minimum is 120x120.`
        );
      }

      // Check aspect ratio extremes
      const aspectRatio = video.videoWidth / video.videoHeight;
      if (aspectRatio > 3 || aspectRatio < 0.33) {
        errors.push(
          `Video "${
            file.name
          }" has an extreme aspect ratio (${aspectRatio.toFixed(
            2
          )}:1). Facebook prefers ratios between 1:3 and 3:1.`
        );
      }

      // Warning for non-standard aspect ratios
      if (aspectRatio < 0.5 || aspectRatio > 2) {
        warnings.push(
          `Video "${file.name}" has an unusual aspect ratio. Consider 16:9 (1.78:1) or 9:16 (0.56:1) for better compatibility.`
        );
      }

      // Warning for very large files
      if (file.size > 1024 * 1024 * 1024) {
        // 1GB
        warnings.push(
          `Video "${file.name}" is very large (${formatFileSize(
            file.size
          )}). Consider compressing for faster upload.`
        );
      }

      // Check if it's not MP4 format
      if (file.type !== "video/mp4") {
        warnings.push(
          `Video "${file.name}" is ${file.type}. MP4 format is recommended for best compatibility.`
        );
      }

      console.log(`Video metadata for ${file.name}:`, {
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
        aspectRatio: aspectRatio.toFixed(2),
        size: formatFileSize(file.size),
        type: file.type,
      });

      // Add warnings to errors for display
      if (warnings.length > 0) {
        errors.push(...warnings.map((w) => `⚠️ ${w}`));
      }

      URL.revokeObjectURL(video.src);
      resolve(errors);
    };

    video.onerror = () => {
      errors.push(
        `Video "${file.name}" appears to be corrupted or in an unsupported format. Try converting to MP4 with H.264 codec.`
      );
      URL.revokeObjectURL(video.src);
      resolve(errors);
    };

    video.src = URL.createObjectURL(file);
  });
}

// File validation functions
async function validateFile(file) {
  const errors = [];

  if (file.type.startsWith("video/")) {
    // Basic video validation
    if (file.size > MAX_VIDEO_SIZE) {
      errors.push(
        `Video file "${file.name}" is too large. Maximum size is 4GB.`
      );
    }

    if (!SUPPORTED_VIDEO_FORMATS.includes(file.type)) {
      errors.push(
        `Video format "${file.type}" is not supported. Supported formats: MP4, MOV, AVI, WebM`
      );
    }

    // Advanced video validation
    const videoErrors = await validateVideoFile(file);
    errors.push(...videoErrors);
  } else if (file.type.startsWith("image/")) {
    // Image validation
    if (file.size > MAX_IMAGE_SIZE) {
      errors.push(
        `Image file "${file.name}" is too large. Maximum size is 100MB.`
      );
    }

    if (!SUPPORTED_IMAGE_FORMATS.includes(file.type)) {
      errors.push(
        `Image format "${file.type}" is not supported. Supported formats: JPEG, PNG, GIF, WebP`
      );
    }
  } else {
    errors.push(
      `File type "${file.type}" is not supported. Only images and videos are allowed.`
    );
  }

  return errors;
}

function formatFileSize(bytes) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

// File handling
function handleFileUpload(event) {
  const files = Array.from(event.target.files || []);
  validateAndAddFiles(files);
}

function handleVideoUpload(event) {
  const files = Array.from(event.target.files || []);
  validateAndAddFiles(files);
}

function validateAndAddFiles(files) {
  const validFiles = [];
  const validationErrors = [];

  // Clear previous validation errors
  fileValidationError.value = null;

  // Use async validation for each file
  Promise.all(files.map((file) => validateFile(file)))
    .then((fileErrorsArray) => {
      fileErrorsArray.forEach((errors, index) => {
        if (errors.length === 0) {
          validFiles.push(files[index]);
        } else {
          validationErrors.push(...errors);
        }
      });

      if (validationErrors.length > 0) {
        fileValidationError.value = validationErrors.join("; ");
        console.error("File validation errors:", validationErrors);
      }

      if (validFiles.length > 0) {
        selectedFiles.value = [...selectedFiles.value, ...validFiles];
        console.log(`Added ${validFiles.length} valid files`);
      }
    })
    .catch((error) => {
      console.error("File validation failed:", error);
      fileValidationError.value = "Failed to validate files. Please try again.";
    });
}

function removeFile(index) {
  const fileToRemove = selectedFiles.value[index];
  
  // Clean up the blob URL before removing the file
  cleanupFileUrl(fileToRemove);
  
  selectedFiles.value.splice(index, 1);
}

function triggerFileUpload() {
  fileInput.value?.click();
  console.log("triggered file upload");
}

function triggerVideoUpload() {
  videoInput.value?.click();
  console.log("triggered video upload");
}

// Generate preview URL for selected files
function getFilePreview(file) {
  // Use file name and size as a unique key
  const fileKey = `${file.name}-${file.size}-${file.lastModified}`;
  
  // Return cached URL if it exists
  if (filePreviewUrls.value.has(fileKey)) {
    return filePreviewUrls.value.get(fileKey);
  }
  
  // Create new URL and cache it
  const url = URL.createObjectURL(file);
  filePreviewUrls.value.set(fileKey, url);
  return url;
}

// Clean up blob URLs when files are removed
function cleanupFileUrl(file) {
  const fileKey = `${file.name}-${file.size}-${file.lastModified}`;
  const url = filePreviewUrls.value.get(fileKey);
  if (url) {
    URL.revokeObjectURL(url);
    filePreviewUrls.value.delete(fileKey);
  }
}

// Check if file is video
function isVideoFile(file) {
  return file.type.startsWith("video/");
}

// Page selection
function onPageChange() {
  const page = pages.value.find((p) => p.id === selectedPageId.value);
  if (page) {
    selectPage(page);
  }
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
    // Clear any previous validation errors
    fileValidationError.value = null;

    if (!postContent.value.trim()) {
      throw new Error("Post content is required");
    }

    // Validate files before submission (async)
    const validationErrorsArray = await Promise.all(
      selectedFiles.value.map((file) => validateFile(file))
    );
    const validationErrors = validationErrorsArray.flat();

    if (validationErrors.length > 0) {
      fileValidationError.value = validationErrors.join("; ");
      throw new Error("Please fix file validation errors before posting");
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

    let scheduledTime;
    if (schedulePost.value && scheduledDate.value) {
      const scheduleTime = new Date(scheduledDate.value);
      scheduledTime = Math.floor(scheduleTime.getTime() / 1000);
      postData.scheduled_publish_time = scheduledTime.toString();
    }

    // Post to Facebook if selected
    if (platforms.value.facebook && canPost.value) {
      if (selectedFiles.value.length > 0) {
        // Post with files using the new file upload methods
        for (const file of selectedFiles.value) {
          console.log(
            `📤 Uploading ${
              file.type.startsWith("video/") ? "video" : "image"
            }: ${file.name} (${formatFileSize(file.size)})`
          );
          await postWithFile(postContent.value.trim(), file, scheduledTime);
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

    // Provide more specific error messages for common video upload issues
    if (err.message && err.message.includes("video file")) {
      // This is a video upload specific error
      if (err.message.includes("problem uploading")) {
        const videoFiles = selectedFiles.value.filter((f) =>
          f.type.startsWith("video/")
        );
        if (videoFiles.length > 0) {
          const fileInfo = videoFiles
            .map((f) => `${f.name} (${formatFileSize(f.size)}, ${f.type})`)
            .join(", ");
          fileValidationError.value = `Video upload failed: ${fileInfo}. Try using MP4 format with H.264 codec, or reduce file size.`;
        }
      }
    }

    // Error is handled by the composable and displayed in the UI
  }
}

// Reset form
function resetForm() {
  // Clean up all blob URLs before clearing files
  selectedFiles.value.forEach(file => cleanupFileUrl(file));
  
  postContent.value = "";
  postLink.value = "";
  selectedFiles.value = [];
  schedulePost.value = false;
  scheduledDate.value = "";
  fileValidationError.value = null;
  filePreviewUrls.value.clear();
  
  if (fileInput.value) {
    fileInput.value.value = "";
  }
  if (videoInput.value) {
    videoInput.value.value = "";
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
  if (isAuthenticated.value) {
    await initialize();

    // Auto-select first page if only one exists
    if (pages.value.length === 1 && pages.value[0]) {
      selectedPageId.value = pages.value[0].id;
    }
  }
});

// Cleanup blob URLs when component is unmounted
onUnmounted(() => {
  // Clean up all blob URLs to prevent memory leaks
  filePreviewUrls.value.forEach(url => {
    URL.revokeObjectURL(url);
  });
  filePreviewUrls.value.clear();
});
</script>
