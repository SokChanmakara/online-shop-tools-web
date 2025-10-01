<template>
  <div class="buyer-card" :class="cardBorderClass">
    <div class="flex justify-between items-center">
      <div class="flex flex-row items-center gap-2 justify-start">
        <img
          :src="buyer.avatar || '/favicon.ico'"
          alt="Buyer Avatar"
          class="w-9 h-9 bg-slate-200 rounded-full object-cover"
        />
        <div class="flex flex-col items-start justify-center">
          <p>{{ buyer.buyerName }}</p>
          <small class="text-slate-400">{{
            buyer.createAt || "12-Aug-2025, 05:30 PM"
          }}</small>
        </div>
      </div>
      <div class="flex flex-row items-center justify-end">
        <!-- <label class="p-0 m-0 mr-2">Status</label> -->
        <div class="relative">
          <div
            class="border rounded px-2 py-1 text-sm focus:outline-none focus:ring w-[100px] pr-8 cursor-pointer bg-white"
            @click="toggleDropdown"
          >
            <span v-if="!selectedStatus" class="text-gray-400">Status</span>
            <span v-else class="text-gray-900">{{ selectedStatus }}</span>
          </div>
          <Icon
            icon="material-symbols:keyboard-arrow-down-rounded"
            class="absolute right-0 top-2 text-gray-500 cursor-pointer transition-transform"
            :class="{ 'rotate-180': isDropdownOpen }"
            @click="toggleDropdown"
          />

          <!-- Dropdown Options -->
          <div
            v-if="isDropdownOpen"
            class="absolute top-full left-0 w-full bg-white border rounded shadow-lg z-10 mt-1"
          >
            <div
              v-for="option in statusOptions"
              :key="option.value"
              class="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
              :class="{
                'bg-blue-50 text-blue-600': selectedStatus === option.label,
              }"
              @click="selectStatus(option.value, option.label)"
            >
              {{ option.label }}
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- AI Analyzed Information -->
    <div class="space-y-4 my-4 bg-white rounded-lg p-4 border border-gray-200">
      <!-- <h4 class="text-sm font-medium text-gray-800 mb-2 flex items-center gap-1.5">
      <Icon icon="mdi:information-outline" width="16" height="16" />
      Customer Information
      </h4> -->

      <div class="grid gap-3">
        <!-- Product Info -->
        <div class="flex items-start gap-2.5">
          <div class="flex-shrink-0 w-5 h-5 mt-0.5 text-gray-800">
            <Icon icon="mdi:package-variant" width="20" height="20" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-xs font-medium text-gray-500 uppercase"
                >Product:</span
              >
              <span
                class="text-sm font-medium relative group cursor-help"
                :class="
                  buyer.analyzedProduct
                    ? 'text-gray-800'
                    : 'text-gray-500 italic'
                "
              >
                <span class="truncate inline-block max-w-[150px]">{{
                  buyer.analyzedProduct || "Not detected"
                }}</span>
                <!-- Tooltip -->
                <span
                  class="invisible group-hover:visible absolute left-0 top-full mt-1 bg-black text-white text-xs rounded px-2 py-1 z-30 shadow-lg w-max max-w-xs"
                >
                  {{ buyer.analyzedProduct || "Not detecgggggted" }}
                </span>
              </span>
              <span
                v-if="buyer.analyzedProductConfidence"
                class="px-1.5 py-0.5 text-xs font-medium bg-gray-200 text-gray-800 rounded-full"
              >
                {{ Math.round(buyer.analyzedProductConfidence * 100) }}%
              </span>
            </div>
          </div>
        </div>

        <!-- Location Info -->
        <div class="flex items-start gap-2.5">
          <div class="flex-shrink-0 w-5 h-5 mt-0.5 text-gray-800">
            <Icon icon="mdi:map-marker" width="20" height="20" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-xs font-medium text-gray-500 uppercase"
                >Location:</span
              >
              <span
                class="text-sm font-medium"
                :class="
                  buyer.analyzedLocation
                    ? 'text-gray-800'
                    : 'text-gray-500 italic'
                "
              >
                {{ buyer.analyzedLocation || "Not provided" }}
              </span>
              <span
                v-if="buyer.analyzedLocationConfidence"
                class="px-1.5 py-0.5 text-xs font-medium bg-gray-200 text-gray-800 rounded-full"
              >
                {{ Math.round(buyer.analyzedLocationConfidence * 100) }}%
              </span>
            </div>
          </div>
        </div>

        <!-- Phone Info -->
        <div class="flex items-start gap-2.5">
          <div class="flex-shrink-0 w-5 h-5 mt-0.5 text-gray-800">
            <Icon icon="mdi:phone" width="20" height="20" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-xs font-medium text-gray-500 uppercase"
                >Phone:</span
              >
              <span
                class="text-sm font-medium"
                :class="
                  buyer.phoneNumber ? 'text-gray-800' : 'text-gray-500 italic'
                "
              >
                {{ buyer.phoneNumber || "Not provided" }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- AI Analyse Message -->
    <div class="messages-container">
      <div class="message-section analyzed-message">
        <h4 class="message-title">
          <Icon icon="ic:round-android" class="text-blue-400 w-4 h-4" />
          Analyse Message
        </h4>
      </div>
    </div>
    <!-- Messages Section -->
    <div class="messages-container">
      <!-- Multiple Original Messages -->
      <div
        v-if="buyer.messages && buyer.messages.length > 0"
        class="message-section original-message"
      >
        <div class="flex justify-between items-center mb-2">
          <h4 class="message-title mb-0 flex items-center gap-1.5">
            <Icon icon="mdi:message-text" width="14" height="14" />
            Messages ({{ buyer.messages.length }})
          </h4>
        </div>
        <div class="flex gap-2 mb-2">
          <button
            @click="openModal()"
            class="text-xs rounded-lg border-2 border-blue-300 bg-blue-500 text-white px-3 py-1.5 hover:bg-blue-50 hover:text-blue-600 transition-colors font-medium"
          >
            Chat
          </button>
          <button
            @click="openModal()"
            class="text-xs rounded-lg border-2 border-blue-300 bg-blue-500 text-white px-3 py-1.5 hover:bg-blue-50 hover:text-blue-600 transition-colors font-medium"
          >
            Comment
          </button>
        </div>
        <div class="messenger-chat-container">
          <!-- Messages Area -->
          <div class="messages-scroll-container">
            <div
              v-for="(message, index) in buyer.messages"
              :key="index"
              class="message-bubble-wrapper"
              :class="{ 'is-own-message': index % 2 === 0 }"
            >
              <div class="message-bubble">
                <div class="message-header">
                  <img
                    :src="
                      index % 2 === 0
                        ? '/favicon.ico'
                        : buyer.avatar || '/favicon.ico'
                    "
                    alt="Profile"
                    class="message-avatar"
                  />
                  <div class="message-info">
                    <span class="message-sender">
                      {{ index % 2 === 0 ? "You" : buyer.buyerName }}
                    </span>
                    <span class="message-timestamp">
                      {{ formatMessageTime(index) }}
                    </span>
                  </div>
                </div>
                <div class="message-content">
                  <p class="message-text break-words whitespace-pre-wrap">
                    {{ message }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Message Input Area -->
          <div class="message-input-area">
            <div class="input-container">
              <input
                v-model="newMessage"
                type="text"
                placeholder="Type a message..."
                class="message-input"
                @keypress.enter="sendMessage"
              />
              <button
                @click="sendMessage"
                class="send-button"
                :disabled="!newMessage.trim()"
              >
                <Icon icon="mdi:send" width="18" height="18" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Single Original Message (fallback) -->
      <div v-else-if="buyer.message" class="message-section original-message">
        <h4 class="message-title">
          <Icon icon="mdi:message-text" width="14" height="14" />
          Original Message
        </h4>
        <p class="message-text">{{ buyer.message }}</p>
      </div>

      <!-- AI Analyzed Message -->
      <div
        class="message-section analyzed-message"
        v-if="buyer.analyzedMessage"
      >
        <h4 class="message-title">
          <Icon icon="mdi:brain" width="14" height="14" />
          AI Analysis
        </h4>
        <p class="message-text">{{ buyer.analyzedMessage }}</p>
        <div v-if="buyer.buyerIntent" class="intent-analysis">
          <span class="intent-label">Intent:</span>
          <span class="intent-value" :class="intentClass">{{
            buyer.buyerIntent
          }}</span>
          <span v-if="buyer.confidence" class="confidence-badge">
            {{ Math.round(buyer.confidence * 100) }}%
          </span>
        </div>
      </div>
    </div>

    <!-- All Messages Modal -->
    <Teleport to="body">
      <div
        v-if="showAllMessages"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[99999]"
        @click.self="closeModal"
        style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; margin: 0"
      >
        <div
          class="bg-white rounded-lg shadow-2xl w-full max-w-2xl h-[80vh] flex flex-col mx-4 my-4"
          @click.stop
        >
          <!-- Modal Header -->
          <div
            class="flex justify-between items-center p-4 border-b flex-shrink-0"
          >
            <h3 class="text-lg font-semibold">
              All Messages from {{ buyer.buyerName }}
            </h3>
            <button
              @click="closeModal"
              class="text-gray-500 hover:text-gray-800 text-xl p-1 rounded hover:bg-gray-100"
            >
              ✕
            </button>
          </div>

          <!-- Modal Body - Scrollable -->
          <div class="flex-1 overflow-y-scroll p-4">
            <div
              v-for="(message, index) in buyer.messages"
              :key="index"
              class="message-item-modal"
            >
              <div class="bg-gray-50 rounded-lg p-3 mb-3 break-words">
                <p
                  class="text-sm text-gray-900 leading-relaxed whitespace-pre-wrap"
                >
                  {{ message }}
                </p>
              </div>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="p-4 border-t bg-gray-50 flex-shrink-0">
            <div class="text-sm text-gray-600">
              Total: {{ buyer.messages.length }} messages
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <div class="card-actions">
      <button
        v-if="!buyer.isComplete"
        class="contact-btn warning"
        @click="$emit('contact', buyer)"
      >
        <Icon icon="line-md:facebook" width="16" height="16" />
        Contact Customer
      </button>
      <button
        v-else
        class="contact-btn success"
        @click="$emit('contact', buyer)"
      >
        <Icon icon="line-md:facebook" width="16" height="16" />
        Contact via Facebook
      </button>
    </div>
  </div>
</template>

<script setup>
import { Icon } from "@iconify/vue";
import { computed, onMounted, onUnmounted, ref } from "vue";

const props = defineProps({
  buyer: { type: Object, required: true },
});

defineEmits(["contact"]);

// Modal state for showing all messages
const showAllMessages = ref(false);

// Message input state
const newMessage = ref("");

// Use the buyers composable for formatting and utilities
const { formatTimestamp, getIntentColor, getIntentIcon } = useBuyers();

// Computed properties for styling and status
const cardBorderClass = computed(() => {
  // Check if AI analyzed data is complete
  const hasAnalyzedData =
    props.buyer.analyzedProduct &&
    props.buyer.analyzedName &&
    props.buyer.analyzedLocation;
  return hasAnalyzedData ? "border-complete" : "border-incomplete";
});

const statusClass = computed(() => {
  const hasAnalyzedData =
    props.buyer.analyzedProduct &&
    props.buyer.analyzedName &&
    props.buyer.analyzedLocation;
  return hasAnalyzedData ? "status-complete" : "status-incomplete";
});

const statusIcon = computed(() => {
  const hasAnalyzedData =
    props.buyer.analyzedProduct &&
    props.buyer.analyzedName &&
    props.buyer.analyzedLocation;
  return hasAnalyzedData ? "mdi:check-circle" : "mdi:alert-circle";
});

// Intent-based styling
const intentClass = computed(() => {
  return getIntentColor(props.buyer.buyerIntent);
});

const intentIcon = computed(() => {
  return getIntentIcon(props.buyer.buyerIntent);
});

// Username extraction
const username = computed(() => {
  // Extract username from buyerName or provide fallback
  if (props.buyer.buyerName && props.buyer.buyerName.includes(" ")) {
    return props.buyer.buyerName.toLowerCase().replace(/\s+/g, "_");
  }
  return props.buyer.buyerName?.toLowerCase() || "unknown_user";
});

// Status select logic
const selectedStatus = ref("");
const isDropdownOpen = ref(false);
const statusOptions = [
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "Progressing" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

function toggleDropdown() {
  isDropdownOpen.value = !isDropdownOpen.value;
}

function selectStatus(value, label) {
  selectedStatus.value = label;
  isDropdownOpen.value = false;
}

// Message functions
function sendMessage() {
  if (newMessage.value.trim()) {
    // In a real app, you'd emit this to parent or call an API
    console.log("Sending message:", newMessage.value);
    // For demo purposes, you could add to buyer.messages
    // buyer.messages.push(newMessage.value);
    newMessage.value = "";
  }
}

function formatMessageTime(index) {
  // Generate realistic timestamps (in a real app, messages would have actual timestamps)
  const now = new Date();
  const messageTime = new Date(now.getTime() - index * 15 * 60 * 1000); // 15 minutes apart
  return messageTime.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

// Modal functions
function closeModal() {
  showAllMessages.value = false;
  // Re-enable body scroll
  document.body.style.overflow = "";
}

function openModal() {
  showAllMessages.value = true;
  // Prevent body scroll
  document.body.style.overflow = "hidden";
}

// Handle escape key
function handleEscapeKey(event) {
  if (event.key === "Escape" && showAllMessages.value) {
    closeModal();
  }
}

// Add/remove event listeners
onMounted(() => {
  document.addEventListener("keydown", handleEscapeKey);
});

onUnmounted(() => {
  document.removeEventListener("keydown", handleEscapeKey);
  // Clean up body scroll state
  document.body.style.overflow = "";
});
</script>

<style scoped>
.buyer-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 2px solid transparent;
  transition: all 0.3s ease;
  font-family: "Inter", sans-serif;
  min-height: 300px;
}

.buyer-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.border-complete {
  border-color: #10b981; /* Green border for complete info */
}

/* .border-incomplete {
  border-color: #ef4444; 
} */
/* Red border for incomplete info */

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.buyer-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.status-indicators {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
}

.avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.buyer-name {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.timestamp {
  font-size: 12px;
  color: #6b7280;
  margin: 2px 0 0 0;
}

.status-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
}

.intent-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border-radius: 12px;
  background-color: rgba(0, 0, 0, 0.05);
  font-size: 11px;
  font-weight: 500;
}

.intent-text {
  text-transform: capitalize;
}

.status-complete {
  background-color: #dcfce7;
  color: #16a34a;
}

.status-incomplete {
  background-color: #fee2e2;
  color: #dc2626;
}

.buyer-details {
  margin-bottom: 20px;
}

.analysis-section,
.profile-section {
  margin-bottom: 16px;
  padding: 12px;
  border-radius: 8px;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
}

.analysis-section {
  background-color: #f0f9ff;
  border-color: #bae6fd;
}

.profile-section {
  background-color: #f9fafb;
  border-color: #d1d5db;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #374151;
  margin: 0 0 12px 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.detail-icons {
  color: #6b7280;
  flex-shrink: 0;
}

.detail-label {
  font-weight: 500;
  color: #374151;
  min-width: 70px;
  font-size: 13px;
}

.detail-value {
  color: #1f2937;
  font-size: 14px;
  flex: 1;
}

.detail-value.missing {
  color: #ef4444;
  font-style: italic;
}

.confidence-badge {
  background-color: #dbeafe;
  color: #1e40af;
  padding: 2px 6px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 600;
  margin-left: 8px;
}

/* .messages-container {
  margin-bottom: 16px;
} */

.message-section {
  background-color: #f8fafc;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
}

.original-message {
  background-color: #fff7ed;
  border-left: 4px solid #f59e0b;
}

.analyzed-message {
  background-color: #f0f9ff;
  border-left: 4px solid #3b82f6;
}

.message-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  margin: 0 0 8px 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.message-text {
  font-size: 14px;
  color: #374151;
  line-height: 1.5;
  margin: 0 0 8px 0;
}

.message-item {
  margin-bottom: 8px;
}

.message-item:last-child {
  margin-bottom: 0;
}

.messenger-chat-container {
  display: flex;
  flex-direction: column;
  height: 300px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  background-color: #f8fafc;
}

.messages-scroll-container {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: #c1c1c1 #f1f1f1;
  padding: 12px;
  background-color: #ffffff;
}

.message-bubble-wrapper {
  margin-bottom: 16px;
  display: flex;
  align-items: flex-start;
}

.message-bubble-wrapper.is-own-message {
  justify-content: flex-end;
}

.message-bubble-wrapper.is-own-message .message-bubble {
  background-color: #3b82f6;
  color: white;
  margin-left: 40px;
}

.message-bubble-wrapper:not(.is-own-message) .message-bubble {
  background-color: #f1f5f9;
  color: #1f2937;
  margin-right: 40px;
}

.message-bubble {
  max-width: 70%;
  border-radius: 18px;
  padding: 12px 16px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.message-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.message-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.message-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.message-sender {
  font-size: 11px;
  font-weight: 600;
  opacity: 0.8;
}

.message-timestamp {
  font-size: 10px;
  opacity: 0.6;
}

.message-content {
  margin-top: 4px;
}

.message-content .message-text {
  font-size: 14px;
  line-height: 1.4;
  margin: 0;
}

.message-input-area {
  border-top: 1px solid #e5e7eb;
  background-color: #ffffff;
  padding: 12px;
  flex-shrink: 0;
}

.input-container {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  background-color: #f8fafc;
  border-radius: 24px;
  padding: 4px 6px 4px 12px !important;
  border: 1px solid #e2e8f0;
  transition: border-color 0.2s ease;
  width: 100%;
  box-sizing: border-box;
}

.input-container:focus-within {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.input-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.message-input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 12px;
  padding: 8px 0;
  color: #1f2937;
  min-width: 0;
}

.message-input::placeholder {
  color: #6b7280;
}

.send-button {
  background-color: #3b82f6 !important;
  color: white !important;
  border: none !important;
  border-radius: 50% !important;
  width: 26px !important;
  height: 26px !important;
  min-width: 30px !important;
  min-height: 30px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  cursor: pointer !important;
  transition: all 0.2s ease !important;
  flex-shrink: 0 !important;
  z-index: 10;
  position: relative;
}

.send-button:hover:not(:disabled) {
  background-color: #2563eb !important;
  transform: scale(1.05) !important;
}

.send-button:disabled {
  background-color: #9ca3af !important;
  cursor: not-allowed !important;
  transform: none !important;
}

.messages-scroll-container::-webkit-scrollbar {
  width: 6px;
}

.messages-scroll-container::-webkit-scrollbar-track {
  background: #f8fafc;
  border-radius: 3px;
}

.messages-scroll-container::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.messages-scroll-container::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

.intent-analysis {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #e5e7eb;
}

.intent-label {
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
}

.intent-value {
  font-size: 12px;
  font-weight: 500;
  text-transform: capitalize;
}

.card-actions {
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.contact-btn {
  width: 100%;
  padding: 10px 16px;
  border-radius: 8px;
  border: none;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.contact-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.contact-btn.success {
  background-color: #3b5998;
  color: white;
}

.contact-btn.success:hover:not(:disabled) {
  background-color: #8be5ff;
}

.contact-btn.warning {
  background-color: #3b5998;
  color: white;
}

.contact-btn.warning:hover:not(:disabled) {
  background-color: #199dc2;
}

.contact-btn:disabled {
  background-color: #e5e7eb;
  color: #9ca3af;
}

.message-item-modal {
  margin-bottom: 12px;
}

.message-item-modal:last-child {
  margin-bottom: 0;
}

/* Modal overlay styling */
.fixed.inset-0 {
  backdrop-filter: blur(4px);
  pointer-events: auto;
  user-select: none;
  z-index: 99999 !important;
}

/* Modal content styling */
.fixed.inset-0 > div {
  pointer-events: auto;
  user-select: text;
  position: relative;
  z-index: 100000;
}

/* Modal body scrolling */
.flex-1.overflow-y-scroll {
  scrollbar-width: thin;
  scrollbar-color: #c1c1c1 #f1f1f1;
  overflow-y: scroll !important;
  overflow-x: hidden;
}

.flex-1.overflow-y-scroll::-webkit-scrollbar {
  width: 12px;
}

.flex-1.overflow-y-scroll::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 6px;
}

.flex-1.overflow-y-scroll::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 6px;
}

.flex-1.overflow-y-scroll::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

.flex-1.overflow-y-auto {
  scrollbar-width: thin;
  scrollbar-color: #c1c1c1 #f1f1f1;
  overflow-y: auto;
  overflow-x: hidden;
}

.flex-1.overflow-y-auto::-webkit-scrollbar {
  width: 10px;
}

.flex-1.overflow-y-auto::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 5px;
}

.flex-1.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 5px;
}

.flex-1.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* Message item modal styling */
.message-item-modal {
  margin-bottom: 12px;
}

.message-item-modal:last-child {
  margin-bottom: 0;
}
</style>
style
