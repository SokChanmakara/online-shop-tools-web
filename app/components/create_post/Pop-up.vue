<template>
  <div
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-30"
  >
    <div
      class="bg-white p-8 rounded-lg shadow-2xl relative w-full max-w-md animate-fade-in"
    >
      <!-- Close button -->
      <button
        @click="$emit('close')"
        class="absolute top-3 right-3 text-gray-500 hover:text-gray-800 text-2xl focus:outline-none"
        aria-label="Close"
      >
        ✕
      </button>
      <h2 class="text-2xl font-bold mb-4 text-start">Create a New Post</h2>
      <div class="flex flex-col">
        <button
          @click="$emit('addImage')"
          class="px-2 flex items-center gap-8 py-2 rounded-md hover:bg-slate-200"
          type="button"
        >
          <Icon name="majesticons:image" class="w-6 h-6 text-grey-500" />
          <label for=""> Photos</label>
        </button>
        <button
          @click="$emit('addVideo')"
          class="px-2 flex items-center gap-8 py-2 rounded-md hover:bg-slate-200"
          type="button"
        >
          <Icon name="majesticons:video-plus" class="w-6 h-6 text-grey-500" />
          <label for="">Video</label>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>

</script>

