<script setup>
import { ref, computed } from 'vue';

// Define props
const props = defineProps({
  borderColor: {
    type: String,
    default: 'border-blue-500'
  },
  badgeColor: {
    type: String,
    default: 'bg-blue-500'
  },
  postMessage: {
    type: String,
    default: ''
  },
  previewsImages: {
    type: Array,
    default: () => []
  },
  fileTypes: {
    type: Array,
    default: () => []
  },
  showTextarea: {
    type: Boolean,
    default: true
  },
  showFooter: {
    type: Boolean,
    default: true
  },
  textBgClass: {
    type: String,
    default: ''
  }
});

// Define emits
const emit = defineEmits([
  'update:postMessage',
  'attachImage',
  'attachVideo',
  'removeMedia',
  'clearAllMedia',
  'openModal'
]);

// Local textarea ref
const textareaRef = ref(null);

// Auto-resize textarea based on content
function autoResize() {
  if (textareaRef.value) {
    textareaRef.value.style.height = "auto";
    textareaRef.value.style.height = textareaRef.value.scrollHeight + "px";
  }
}

// Computed for v-model
const message = computed({
  get: () => props.postMessage,
  set: (value) => emit('update:postMessage', value)
});
</script>

<template>
  <div
    class="p-4 bg-white rounded-lg shadow border-l-4 relative"
    :class="borderColor"
  >
    <!-- Slot for counter badge -->
    <slot name="badge"></slot>

    <!-- Slot for header -->
    <slot name="header"></slot>

    <!-- Post Content Preview -->
    <!-- Textarea for editing (optional) -->
    <textarea
      v-if="showTextarea"
      ref="textareaRef"
      v-model="message"
      rows="1"
      class="block p-2.5 w-full mb-2 text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 resize-none overflow-hidden"
      placeholder="Write your thoughts here..."
      @input="autoResize"
    ></textarea>

    <!-- Read-only text display (alternative to textarea) -->
    <div v-else-if="postMessage.trim()" class="my-4">
      <div class="rounded-lg p-3" :class="textBgClass || 'bg-gray-50'">
        <p class="whitespace-pre-wrap text-gray-800 text-sm">{{ postMessage }}</p>
      </div>
    </div>

    <!-- Post Media -->
    <div class="mb-4" v-if="previewsImages.length > 0">
      <!-- Case 1: exactly 2 media items -->
      <div v-if="previewsImages.length === 2" class="w-full flex gap-3">
        <div
          v-for="(media, i) in previewsImages"
          :key="i"
          class="flex-1 group relative overflow-hidden rounded-lg bg-gray-50"
        >
          <!-- Remove button (only show if textarea is shown, meaning it's editable) -->
          <button
            v-if="showTextarea"
            type="button"
            @click="emit('removeMedia', i)"
            class="absolute top-2 right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-base hover:bg-red-600 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
          >
            ×
          </button>
          <!-- Image preview -->
          <img
            v-if="fileTypes[i] === 'image'"
            :src="media"
            @click="emit('openModal', i)"
            alt="post image"
            class="w-full h-auto min-h-[150px] max-h-[350px] object-contain shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer transform group-hover:scale-[1.02]"
          />
          <!-- Video preview -->
          <video
            v-else-if="fileTypes[i] === 'video'"
            :src="media"
            @click="emit('openModal', i)"
            class="w-full h-auto min-h-[150px] max-h-[350px] object-contain shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer bg-gray-900"
            controls
            preload="metadata"
          >
            Your browser does not support the video tag.
          </video>
        </div>
      </div>

      <!-- Case 2: 1 media item -->
      <div
        v-else-if="previewsImages.length === 1"
        class="w-full flex items-center justify-center group relative"
      >
        <!-- Remove button -->
        <button
          v-if="showTextarea"
          type="button"
          @click="emit('removeMedia', 0)"
          class="absolute top-2 right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-base hover:bg-red-600 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
        >
          ×
        </button>
        <!-- Image preview -->
        <img
          v-if="fileTypes[0] === 'image'"
          :src="previewsImages[0]"
          @click="emit('openModal', 0)"
          alt="post image"
          class="w-full max-h-[500px] rounded-lg shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer object-contain transform group-hover:scale-[1.01] bg-gray-50"
        />
        <!-- Video preview -->
        <video
          v-else-if="fileTypes[0] === 'video'"
          :src="previewsImages[0]"
          @click="emit('openModal', 0)"
          class="w-full max-h-[500px] rounded-lg shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer bg-gray-900"
          controls
          preload="metadata"
        >
          Your browser does not support the video tag.
        </video>
      </div>

      <!-- Case 3: > 2 media items -->
      <div v-else class="w-full flex flex-col items-start gap-3">
        <!-- Clear all button (only if editable) -->
        <button
          v-if="showTextarea"
          @click="emit('clearAllMedia')"
          type="button"
          class="text-red-500 hover:text-red-700 text-sm underline"
        >
          Clear All Media
        </button>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-2 w-full">
          <div
            v-for="(media, i) in previewsImages.slice(0, 6)"
            :key="i"
            class="relative group aspect-square"
          >
            <!-- Remove button -->
            <button
              v-if="showTextarea"
              type="button"
              @click="emit('removeMedia', i)"
              class="absolute top-2 right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-base hover:bg-red-600 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
            >
              ×
            </button>
            <img
              v-if="fileTypes[i] === 'image'"
              :src="media"
              alt="post image"
              class="w-full h-full object-cover rounded-lg shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer transform group-hover:scale-105"
              @click="emit('openModal', i)"
            />
            <!-- Video preview -->
            <video
              v-else-if="fileTypes[i] === 'video'"
              :src="media"
              class="w-full h-full object-cover rounded-lg shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer"
              @click="emit('openModal', i)"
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
              <div
                class="bg-black bg-opacity-60 rounded-full p-2 group-hover:bg-opacity-75 transition-all duration-200"
              >
                <Icon name="majesticons:play" class="w-5 h-5 text-white" />
              </div>
            </div>

            <!-- Overlay if more remain -->
            <div
              v-if="i === 5 && previewsImages.length > 6"
              class="absolute inset-0 bg-gradient-to-br from-black/70 to-black/50 flex items-center justify-center rounded-lg cursor-pointer backdrop-blur-sm group-hover:from-black/80 group-hover:to-black/60 transition-all duration-300"
              @click="emit('openModal', i)"
            >
              <span class="text-white text-lg font-bold">
                +{{ previewsImages.length - 6 }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Slot for empty state -->
    <slot name="empty-state"></slot>

    <!-- Post footer (only if showFooter is true) -->
    <div
      v-if="showFooter"
      class="flex items-center justify-between mt-3 pt-3 border-t border-gray-200"
    >
      <slot name="footer-left">
        <div class="text-xs text-gray-500">Add to your post</div>
      </slot>
      
      <slot name="footer-right">
        <div class="text-xs text-gray-400">
          <div class="flex items-center gap-2">
            <!-- Image Icon with Tooltip -->
            <div class="relative group flex items-center justify-center">
              <span
                class="absolute -top-6 opacity-0 group-hover:opacity-100 transition text-xs bg-gray-700 text-white px-2 py-1 rounded"
              >
                Image
              </span>
              <Icon
                @click="emit('attachImage')"
                name="material-symbols-light:photo-library-rounded"
                class="text-green-500 w-8 h-8 hover:bg-green-200 cursor-pointer p-1 rounded"
              />
            </div>

            <!-- Video Icon with Tooltip -->
            <div class="relative group flex items-center justify-center">
              <span
                class="absolute -top-6 opacity-0 group-hover:opacity-100 transition text-xs bg-gray-700 text-white px-2 py-1 rounded"
              >
                Video
              </span>
              <Icon
                @click="emit('attachVideo')"
                name="material-symbols-light:videocam"
                class="text-blue-500 w-8 h-8 hover:bg-blue-200 cursor-pointer p-1 rounded"
              />
            </div>

            <!-- Emoji Icon (no tooltip) -->
            <Icon
              name="ic:outline-emoji-emotions"
              class="text-orange-500 w-8 h-8"
            />
          </div>
        </div>
      </slot>
    </div>
  </div>
</template>
