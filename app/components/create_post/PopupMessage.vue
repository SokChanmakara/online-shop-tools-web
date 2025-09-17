<template>
  <div
    v-if="visible"
    class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
  >
    <div class="bg-white rounded-lg flex flex-col items-center shadow-lg p-6 w-80">
      <h2 class="text-lg font-semibold mb-2">{{ title }}</h2>
      <p class="text-gray-700 mb-4">{{ message }}</p>
      <button
        class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        @click="close"
      >
        OK
      </button>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from "vue";

const props = defineProps({
  visible: Boolean,
  title: { type: String, default: "Notification" },
  message: { type: String, default: "" },
});

const emit = defineEmits(["close"]);

const close = () => {
  emit("close");
};
</script>
