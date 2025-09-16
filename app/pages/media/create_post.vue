<template>
  <div class="flex w-full h-screen">
    <!-- Create Post Section -->
    <div :style="{ width: leftWidth + 'px' }" class="p-4 bg-gray-50 overflow-auto">
            <CreatePostPopUp
              v-if="isPopupVisible"
              @close="isPopupVisible = false"
            />
      <form action="" class="w-full">
        <div class="flex flex-col gap-4">
          <textarea
            rows="6"
            class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Write your thoughts here..."
          ></textarea>

          <div class="mb-4 flex items-center justify-between px-8 border-2 border-solid rounded-md">
            <button
              @click="isPopupVisible = true"
              class="w-full mr-8 h-full py-2 text-start pl-10 "
              type="button"
              id="popup"
            >
              Add to your post
            </button>

            <div class="flex gap-4">
              <button
                class="px-4 flex items-center gap-2 py-1 rounded-md hover:bg-slate-200"
                type="button"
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
            <label><input type="checkbox" /> Facebook</label>
            <label><input type="checkbox" /> TikTok</label>
            <label><input type="checkbox" /> Instagram</label>
          </div>
          <button class="bg-blue-500 px-[50px] h-[40px] text-white rounded-md">
            Post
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
          <img :src="images[0]" alt="hello" class="w-10 h-10 rounded-full" />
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
          <p>
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam,
            quod. Lorem ipsum dolor sit amet consectetur adipisicing elit.
          </p>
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
  <div v-else-if="images.length === 1" class="w-full flex items-center justify-center">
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

import image from '@/assets/images/image.png'
import CreatePostPopUp from '@/components/create_post/Pop-up.vue'
import { ref, watch } from 'vue'

const images = [image]

const showModal = ref(false)
const currentIndex = ref(0)

function openModal(index) {
  currentIndex.value = index
  showModal.value = true
}
function closeModal() {
  showModal.value = false
}

// --- Splitter logic ---
const leftWidth = ref(400) // default width of left section
let isResizing = false

// Popup visibility
const isPopupVisible = ref(false)

// Watch for popup open to set leftWidth to 60% of window width
watch(isPopupVisible, (visible) => {
  if (visible) {
    leftWidth.value = Math.floor(window.innerWidth * 0.6)
  }
})

function startResize() {
  isResizing = true
  document.addEventListener('mousemove', resize)
  document.addEventListener('mouseup', stopResize)
}

function resize(e) {
  if (isResizing) {
    // enforce min and max widths
    if (e.clientX > 200 && e.clientX < window.innerWidth - 200) {
      leftWidth.value = e.clientX
    }
  }
}

function stopResize() {
  isResizing = false
  document.removeEventListener('mousemove', resize)
  document.removeEventListener('mouseup', stopResize)
}
</script>
