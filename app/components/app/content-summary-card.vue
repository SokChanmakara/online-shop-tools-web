<template>
  <div class="buyer-card" :class="cardBorderClass">
    <div class="flex justify-between items-center">
      <div class="flex flex-row items-center gap-2 justify-start">
        <img
          :src="buyerProfilePicture"
          :alt="`Buyer Avatar - ${buyerDisplayName}`"
          :title="`Debug: ${JSON.stringify({
            profilePic: buyerProfilePicture,
            profile_pic: buyer.profile_pic,
            avatar: buyer.avatar,
          })}`"
          class="w-9 h-9 bg-slate-200 rounded-full object-cover"
          @error="handleImageError"
        />
        <div class="flex flex-col items-start justify-center">
          <p
            class="font-medium text-gray-800"
            :title="`Debug: ${JSON.stringify({
              displayName: buyerDisplayName,
              senderName: buyer.sender_name,
              name: buyer.name,
              buyerName: buyer.buyerName,
            })}`"
          >
            {{ buyerDisplayName }}
          </p>
          <small class="text-slate-400">{{
            formatTimestamp(buyer.createAt || buyer.create_at) ||
            "12-Aug-2025, 05:30 PM"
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
    <!-- Buyer Info  -->
    <div class="space-y-4 my-4 bg-white px-4">
      <!-- Location -->
      <div class="flex items-start gap-2.5">
        <div class="flex-shrink-0 w-5 h-5 mt-0.5 text-gray-800">
          <Icon icon="mdi:map-marker" width="20" height="20" />
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between w-full">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-xs font-medium text-gray-500 uppercase"
                >Location:</span
              >
              <span
                class="text-xs font-medium"
                :class="
                  buyer.location ? 'text-gray-800' : 'text-gray-500 italic'
                "
              >
                {{ buyer.location || "Not provided" }}
              </span>
            </div>
            <!-- Add Location Button -->
            <button
              v-if="!buyer.location"
              @click="addLocation"
              class="add-info-btn"
              title="Add location information"
            >
              <Icon
                icon="ic:baseline-mode-edit-outline"
                width="12"
                height="12"
              />
            </button>
          </div>
        </div>
      </div>

      <!-- Phone Number -->
      <div class="flex items-start gap-2.5">
        <div class="flex-shrink-0 w-5 h-5 mt-0.5 text-gray-800">
          <Icon icon="mdi:phone" width="20" height="20" />
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between w-full">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-xs font-medium text-gray-500 uppercase"
                >Phone:</span
              >
              <span
                class="text-xs font-medium"
                :class="
                  buyer.phoneNumber ? 'text-gray-800' : 'text-gray-500 italic'
                "
              >
                {{ buyer.phoneNumber || "Not provided" }}
              </span>
            </div>
            <!-- Add Phone Button -->
            <button
              v-if="!buyer.phoneNumber"
              @click="addPhone"
              class="add-info-btn"
              title="Add phone number"
            >
              <Icon
                icon="ic:baseline-mode-edit-outline"
                width="12"
                height="12"
              />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Order Info -->
    <div class="space-y-4 my-4 bg-white rounded-lg p-4 border border-gray-200">
      <div v-if="orders?.length" class="grid gap-3">
        <div
          v-for="(order, index) in orders"
          :key="index"
          class="space-y-3 border-b border-gray-100 pb-2 last:border-0 last:pb-0"
        >
          <!-- Product Name -->
          <div class="flex items-start gap-2.5">
            <div class="flex-shrink-0 w-5 h-5 mt-0.5 text-gray-800">
              <Icon icon="mdi:package-variant" width="20" height="20" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between w-full">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="text-xs font-medium text-gray-500 uppercase"
                    >Product:</span
                  >
                  <span
                    class="text-xs font-medium relative group cursor-help"
                    :class="
                      order.product ? 'text-gray-800' : 'text-gray-500 italic'
                    "
                  >
                    <span class="truncate inline-block max-w-[150px]">{{
                      order.product || "Not detected"
                    }}</span>
                    <!-- Tooltip -->
                    <span
                      class="invisible group-hover:visible absolute left-0 top-full mt-1 bg-black text-white text-xs rounded px-2 py-1 z-30 shadow-lg w-max max-w-xs"
                    >
                      {{ order.product || "Not detected" }}
                    </span>
                  </span>
                </div>
                <!-- Add Product Button -->
                <button
                  v-if="!order.product"
                  @click="addProduct(index)"
                  class="add-info-btn"
                  title="Add product information"
                >
                  <Icon
                    icon="ic:baseline-mode-edit-outline"
                    width="12"
                    height="12"
                  />
                </button>
              </div>
            </div>
          </div>
          <!-- Quantity -->
          <div class="flex items-start gap-2.5">
            <div class="flex-shrink-0 w-5 h-5 mt-0.5 text-gray-800">
              <Icon icon="mdi:package-variant" width="20" height="20" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between w-full">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="text-xs font-medium text-gray-500 uppercase"
                    >Quantity:</span
                  >
                  <span
                    class="text-xs font-medium relative group cursor-help"
                    :class="
                      order.quantity ? 'text-gray-800' : 'text-gray-500 italic'
                    "
                  >
                    <span class="truncate inline-block max-w-[150px]">{{
                      order.quantity || "Not detected"
                    }}</span>
                    <!-- Tooltip -->
                    <span
                      class="invisible group-hover:visible absolute left-0 top-full mt-1 bg-black text-white text-xs rounded px-2 py-1 z-30 shadow-lg w-max max-w-xs"
                    >
                      {{ order.quantity || "Not detected" }}
                    </span>
                  </span>
                </div>
                <!-- Add Product Button -->
                <button
                  v-if="!order.quantity"
                  @click="addQuantity(index)"
                  class="add-info-btn"
                  title="Add product information"
                >
                  <Icon
                    icon="ic:baseline-mode-edit-outline"
                    width="12"
                    height="12"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="text-xs text-gray-500 italic text-center">
        No order information detected.
      </div>
    </div>

    <!-- AI Analyse Message -->
    <div class="messages-container">
      <!-- <div class="message-section analyzed-message">
        <h4 class="message-title">
          <Icon icon="ic:round-android" class="text-blue-400 w-4 h-4" />
          Analyse Message
        </h4>
      </div> -->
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
    <!-- Messages Section -->
    <div class="messages-container">
      <!-- Multiple Original Messages -->
      <div
        v-if="displayMessages.length > 0"
        class="message-section original-message"
      >
        <div class="flex justify-between items-center mb-2">
          <h4 class="message-title mb-0 flex items-center gap-1.5">
            <Icon icon="mdi:message-text" width="14" height="14" />
            Messages ({{ displayMessages.length }})
            <span
              v-if="realMessages.length > 0"
              class="text-green-600 text-xs flex items-center gap-1"
            >
              <Icon icon="mdi:check-circle" width="10" height="10" />
              Live
            </span>
            <span
              v-if="
                cache.getMessages(
                  buyer.conversationId || buyer.conversation_id
                )
              "
              class="text-blue-600 text-xs flex items-center gap-1"
            >
              <Icon icon="mdi:cached" width="10" height="10" />
              Cached
            </span>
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
          <button
            @click="refreshMessages()"
            :disabled="isLoadingMessages"
            class="text-xs rounded-lg border-2 border-gray-300 bg-gray-100 text-gray-700 px-3 py-1.5 hover:bg-gray-200 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
            title="Refresh messages from Facebook"
          >
            <Icon
              :icon="isLoadingMessages ? 'mdi:loading' : 'mdi:refresh'"
              width="12"
              height="12"
              :class="{ 'animate-spin': isLoadingMessages }"
            />
            Refresh
          </button>
          <!-- <button
            @click="fetchRealMessages()"
            :disabled="isLoadingMessages"
            class="text-xs rounded-lg border-2 border-gray-300 bg-gray-500 text-white px-3 py-1.5 hover:bg-gray-50 hover:text-gray-600 transition-colors font-medium disabled:opacity-50"
          >
            {{ isLoadingMessages ? 'Loading...' : 'Refresh Messages' }}
          </button> -->
          <!-- <button
            @click="testDirectFetch()"
            class="text-xs rounded-lg border-2 border-green-300 bg-green-500 text-white px-3 py-1.5 hover:bg-green-600 transition-colors font-medium"
          >
            Test Sample Data
          </button> -->
          <!-- <button
            @click="showDebugInfo = !showDebugInfo"
            class="text-xs rounded-lg border-2 border-purple-300 bg-purple-500 text-white px-3 py-1.5 hover:bg-purple-600 transition-colors font-medium"
          >
            {{ showDebugInfo ? 'Hide' : 'Show' }} Debug
          </button> -->
        </div>
        <!-- Loading/Error states -->
        <div
          v-if="messagesError"
          class="text-xs text-red-600 mb-2 p-2 bg-red-50 rounded"
        >
          Error: {{ messagesError }}
        </div>
        <div class="messenger-chat-container">
          <!-- Messages Area -->
          <div class="messages-scroll-container">
            <!-- Loading indicator -->
            <div
              v-if="isLoadingMessages"
              class="flex justify-center items-center py-4"
            >
              <div class="text-sm text-gray-500">Loading messages...</div>
            </div>

            <!-- Messages -->
            <div
              v-for="(message, index) in displayMessages"
              :key="message.messageId || index"
              class="message-bubble-wrapper"
              :class="{ 'is-own-message': message.isOwn }"
            >
              <div class="message-bubble">
                <div class="message-header">
                  <img
                    :src="getMessageAvatar(message)"
                    :alt="message.sender + ' Avatar'"
                    class="message-avatar"
                    @error="handleImageError"
                  />
                  <div class="message-info">
                    <span class="message-sender">
                      {{ message.sender }}
                    </span>
                    <span class="message-timestamp">
                      {{ formatRealMessageTime(message.timestamp, index) }}
                    </span>
                  </div>
                </div>
                <div class="message-content">
                  <!-- Text message -->
                  <p
                    v-if="message.text"
                    class="message-text break-words whitespace-pre-wrap"
                  >
                    {{ message.text }}
                  </p>

                  <!-- Sticker -->
                  <div v-if="message.sticker" class="message-sticker">
                    <img
                      :src="message.sticker.url"
                      :alt="message.sticker.pack?.name || 'Sticker'"
                      class="sticker-image"
                      @error="handleImageError"
                      @load="
                        () =>
                          console.log(
                            '✅ Sticker loaded successfully:',
                            message.sticker.url
                          )
                      "
                    />
                  </div>

                  <!-- Attachments -->
                  <div
                    v-if="message.attachments && message.attachments.length > 0"
                    class="message-attachments"
                  >
                    <div
                      v-for="(attachment, attachIndex) in message.attachments"
                      :key="attachment.id || attachIndex"
                      class="attachment-item"
                    >
                      <!-- Image attachment -->
                      <div
                        v-if="attachment.image_data"
                        class="attachment-image"
                      >
                        <img
                          :src="attachment.image_data.url"
                          :alt="attachment.name || 'Image'"
                          class="attachment-img"
                          @error="handleImageError"
                        />
                      </div>

                      <!-- Video attachment -->
                      <div
                        v-else-if="attachment.video_data"
                        class="attachment-video"
                      >
                        <video
                          :src="attachment.video_data.url"
                          :poster="attachment.video_data.preview_url"
                          controls
                          class="attachment-video-player"
                        >
                          Your browser does not support video playback.
                        </video>
                      </div>

                      <!-- Audio attachment -->
                      <div
                        v-else-if="attachment.audio_data"
                        class="attachment-audio"
                      >
                        <audio
                          :src="attachment.audio_data.url"
                          controls
                          class="attachment-audio-player"
                        >
                          Your browser does not support audio playback.
                        </audio>
                      </div>

                      <!-- File attachment -->
                      <div
                        v-else-if="attachment.file_url"
                        class="attachment-file"
                      >
                        <a
                          :href="attachment.file_url"
                          target="_blank"
                          class="attachment-link"
                        >
                          <Icon
                            icon="mdi:file-document"
                            width="16"
                            height="16"
                          />
                          {{ attachment.name || "File" }}
                        </a>
                      </div>

                      <!-- Generic attachment -->
                      <div v-else class="attachment-generic">
                        <Icon icon="mdi:attachment" width="16" height="16" />
                        {{ attachment.name || "Attachment" }}
                      </div>
                    </div>
                  </div>

                  <!-- Debug info for development (remove in production) -->
                  <!-- <div v-if="message.originalMessage && showDebugInfo" class="text-xs text-gray-400 mt-1 p-1 bg-gray-50 rounded">
                    <details>
                      <summary class="cursor-pointer">Debug Info</summary>
                      <pre class="text-xs">{{ JSON.stringify(message.originalMessage, null, 2) }}</pre>
                    </details>
                  </div> -->
                </div>
              </div>
            </div>

            <!-- No messages state -->
            <div
              v-if="!isLoadingMessages && displayMessages.length === 0"
              class="flex justify-center items-center py-8"
            >
              <div class="text-sm text-gray-500">No messages found</div>
            </div>
          </div>

          <!-- Message Input Area -->
          <div class="message-input-area">
            <div class="input-container">
              <textarea
                v-model="newMessage"
                placeholder="Type a message..."
                class="message-input"
                rows="1"
                ref="messageTextarea"
                @keypress.enter.exact="sendMessage"
                @keypress.enter.shift.exact="addNewLine"
                @input="adjustTextareaHeight"
              ></textarea>
              <button
                @click="openTemplateMessage()"
                class="template-button"
                title="Message Templates"
              >
                <Icon icon="line-md:list-3-filled" width="14" height="14" />
              </button>
              <button
                @click="sendMessage"
                class="send-button"
                :disabled="!newMessage.trim() || isSendingMessage"
              >
                <Icon
                  v-if="isSendingMessage"
                  icon="eos-icons:loading"
                  width="14"
                  height="14"
                />
                <Icon v-else icon="mdi:send" width="14" height="14" />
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
      <!-- <div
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
      </div> -->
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
              All Messages from {{ buyerDisplayName }}
            </h3>
            <button
              @click="closeModal"
              class="text-gray-500 hover:text-gray-800 text-xl p-1 rounded hover:bg-gray-100"
            >
              ✕
            </button>
          </div>

          <!-- Modal Body - Scrollable -->
          <div class="flex-1 overflow-y-scroll p-4 bg-white">
            <!-- Loading indicator -->
            <div
              v-if="isLoadingMessages"
              class="flex justify-center items-center py-8"
            >
              <div class="text-gray-500">Loading messages...</div>
            </div>

            <!-- Messages -->
            <div
              v-for="(message, index) in displayMessages"
              :key="message.messageId || index"
              class="message-bubble-wrapper-modal"
              :class="{ 'is-own-message-modal': message.isOwn }"
            >
              <div class="message-bubble-modal">
                <div class="message-header-modal">
                  <img
                    :src="getMessageAvatar(message)"
                    :alt="message.sender + ' Avatar'"
                    class="message-avatar-modal"
                    @error="handleImageError"
                  />
                  <div class="message-info-modal">
                    <span class="message-sender-modal">
                      {{ message.sender }}
                    </span>
                    <span class="message-timestamp-modal">
                      {{ formatRealMessageTime(message.timestamp, index) }}
                    </span>
                  </div>
                </div>
                <div class="message-content-modal">
                  <!-- Text message -->
                  <p
                    v-if="message.text"
                    class="message-text-modal break-words whitespace-pre-wrap"
                  >
                    {{ message.text }}
                  </p>

                  <!-- Sticker -->
                  <div v-if="message.sticker" class="message-sticker-modal">
                    <img
                      :src="message.sticker.url"
                      :alt="message.sticker.pack?.name || 'Sticker'"
                      class="sticker-image-modal"
                      @error="handleImageError"
                      @load="
                        () =>
                          console.log(
                            '✅ Sticker loaded successfully in modal:',
                            message.sticker.url
                          )
                      "
                    />
                  </div>

                  <!-- Attachments -->
                  <div
                    v-if="message.attachments && message.attachments.length > 0"
                    class="message-attachments-modal"
                  >
                    <div
                      v-for="(attachment, attachIndex) in message.attachments"
                      :key="attachment.id || attachIndex"
                      class="attachment-item-modal"
                    >
                      <!-- Image attachment -->
                      <div
                        v-if="attachment.image_data"
                        class="attachment-image-modal"
                      >
                        <img
                          :src="attachment.image_data.url"
                          :alt="attachment.name || 'Image'"
                          class="attachment-img-modal"
                          @error="handleImageError"
                        />
                      </div>

                      <!-- Video attachment -->
                      <div
                        v-else-if="attachment.video_data"
                        class="attachment-video-modal"
                      >
                        <video
                          :src="attachment.video_data.url"
                          :poster="attachment.video_data.preview_url"
                          controls
                          class="attachment-video-player-modal"
                        >
                          Your browser does not support video playback.
                        </video>
                      </div>

                      <!-- Audio attachment -->
                      <div
                        v-else-if="attachment.audio_data"
                        class="attachment-audio-modal"
                      >
                        <audio
                          :src="attachment.audio_data.url"
                          controls
                          class="attachment-audio-player-modal"
                        >
                          Your browser does not support audio playback.
                        </audio>
                      </div>

                      <!-- File attachment -->
                      <div
                        v-else-if="attachment.file_url"
                        class="attachment-file-modal"
                      >
                        <a
                          :href="attachment.file_url"
                          target="_blank"
                          class="attachment-link-modal"
                        >
                          <Icon
                            icon="mdi:file-document"
                            width="16"
                            height="16"
                          />
                          {{ attachment.name || "File" }}
                        </a>
                      </div>

                      <!-- Generic attachment -->
                      <div v-else class="attachment-generic-modal">
                        <Icon icon="mdi:attachment" width="16" height="16" />
                        {{ attachment.name || "Attachment" }}
                      </div>
                    </div>
                  </div>

                  <!-- Debug info for development (remove in production) -->
                  <!-- <div v-if="message.originalMessage && showDebugInfo" class="text-xs text-gray-400 mt-2 p-2 bg-gray-50 rounded">
                    <details>
                      <summary class="cursor-pointer">Debug Info</summary>
                      <pre class="text-xs overflow-auto max-h-32">{{ JSON.stringify(message.originalMessage, null, 2) }}</pre>
                    </details>
                  </div> -->
                </div>
              </div>
            </div>

            <!-- No messages state -->
            <div
              Can
              I
              Confirm
              what
              product
              you
              prefer?div
              v-if="!isLoadingMessages && displayMessages.length === 0"
              class="flex justify-center items-center py-8"
            >
              <div class="text-gray-500">No messages found</div>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="p-4 border-t bg-gray-50 flex-shrink-0">
            <div class="text-sm text-gray-600 mb-2">
              Total: {{ displayMessages.length }} messages
              <span v-if="realMessages.length > 0" class="text-green-600"
                >(Live Data)</span
              >
              <span v-else class="text-orange-600">(Mock Data)</span>
            </div>
            <!-- Input container field -->
            <div class="message-input-area">
              <div class="input-container">
                <textarea
                  v-model="newMessage"
                  placeholder="Type a message..."
                  class="message-input"
                  rows="1"
                  ref="messageTextarea"
                  @keypress.enter.exact="sendMessage"
                  @keypress.enter.shift.exact="addNewLine"
                  @input="adjustTextareaHeight"
                ></textarea>
                <button
                  @click="openTemplateMessage()"
                  class="template-button"
                  title="Message Templates"
                >
                  <Icon icon="line-md:list-3-filled" width="14" height="14" />
                </button>
                <button
                  @click="sendMessage"
                  class="send-button"
                  :disabled="!newMessage.trim() || isSendingMessage"
                >
                  <Icon
                    v-if="isSendingMessage"
                    icon="eos-icons:loading"
                    width="14"
                    height="14"
                  />
                  <Icon v-else icon="mdi:send" width="14" height="14" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- <div class="card-actions">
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
    </div> -->

    <!-- Message Template for seller -->
    <Teleport to="body">
      <div
        v-if="showMessageTemplate"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[99999]"
        @click.self="closeTemplateMessage"
        style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; margin: 0"
        data-debug="template-modal"
      >
        <div
          class="bg-white rounded-lg shadow-2xl w-full max-w-md h-[70vh] flex flex-col mx-4 my-4"
          @click.stop
        >
          <!-- Modal Header -->
          <div
            class="flex justify-between items-center p-4 border-b flex-shrink-0"
          >
            <h3 class="text-lg font-semibold flex items-center gap-2">
              <Icon icon="mdi:message-text-outline" width="20" height="20" />
              Message Templates
            </h3>
            <button
              @click="closeTemplateMessage"
              class="text-gray-500 hover:text-gray-800 text-xl p-1 rounded hover:bg-gray-100"
            >
              ✕
            </button>
          </div>

          <!-- Modal Body - Template List -->
          <div class="flex-1 overflow-y-scroll p-4">
            <div class="space-y-3">
              <div
                v-for="template in messageTemplates"
                :key="template.id"
                class="template-item"
                @click="selectTemplate(template)"
              >
                <div class="template-header">
                  <h4 class="template-title">{{ template.title }}</h4>
                  <span class="template-category">{{ template.category }}</span>
                </div>
                <p class="template-preview">{{ template.message }}</p>
              </div>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="p-4 border-t bg-gray-50 flex-shrink-0">
            <div class="flex justify-between items-center">
              <span class="text-sm text-gray-600">
                {{ messageTemplates.length }} templates available
              </span>
              <button
                @click="closeTemplateMessage"
                class="px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { Icon } from "@iconify/vue";
import {
  computed,
  onMounted,
  onUnmounted,
  ref,
  Teleport,
  nextTick,
  watchEffect,
} from "vue";
import { useCache } from "~/composables/useCache";
import { useBuyerCardCache } from "~/composables/useBuyerCardCache";
import { useBuyers } from "~/composables/useBuyers";

const props = defineProps({
  buyer: { type: Object, required: true },
  orders: { type: Array, default: () => [] },
});

// Add reactive debugging in development
if (process.dev) {
  watchEffect(() => {
    console.log("🔍 Buyer props updated:", {
      buyer: props.buyer,
      hasName: Boolean(props.buyer?.name),
      hasSenderName: Boolean(props.buyer?.sender_name),
      hasBuyerName: Boolean(props.buyer?.buyerName),
      hasProfilePic: Boolean(props.buyer?.profile_pic),
      hasAvatar: Boolean(props.buyer?.avatar),
      keys: Object.keys(props.buyer || {}),
    });
  });
}

defineEmits(["contact"]);

// Message templates data
const messageTemplates = ref([
  {
    id: 1,
    title: "Greeting",
    category: "Welcome",
    message:
      "Hello! Thank you for your interest in our products. How can I help you today?",
  },
  {
    id: 2,
    title: "Product Information",
    category: "Sales",
    message:
      "I'd be happy to provide more details about this product. What specific information would you like to know?",
  },
  {
    id: 3,
    title: "Inquire Product Information",
    category: "Info",
    message: "Hello, Can I Confirm what product you prefer?",
  },
  {
    id: 4,
    title: "Inquire Location Information",
    category: "Info",
    message: "Hello, Can you provide us the location?",
  },
  {
    id: 5,
    title: "Inquire PhoneNumber Information",
    category: "Info",
    message: "Hello, Can you provide me your phone number?",
  },
  {
    id: 6,
    title: "Price Inquiry",
    category: "Sales",
    message:
      "Thank you for your inquiry! The current price for this item is [PRICE]. Would you like to know about any special offers?",
  },
  {
    id: 7,
    title: "Availability Check",
    category: "Inventory",
    message:
      "Let me check the availability for you. This item is currently in stock and ready for immediate shipping.",
  },
  {
    id: 8,
    title: "Shipping Information",
    category: "Logistics",
    message:
      "We offer free shipping for orders over $20. The prices vary base on the location.",
  },
  {
    id: 9,
    title: "Payment Options",
    category: "Sales",
    message:
      "We accept various payment methods including Cash, and bank transfers. Which would you prefer?",
  },
  {
    id: 10,
    title: "Thank You",
    category: "Support",
    message:
      "Thank you for choosing us! If you have any questions or need assistance, please don't hesitate to ask.",
  },
  {
    id: 11,
    title: "Follow Up",
    category: "Support",
    message:
      "Hi! I wanted to follow up on your recent inquiry. Do you need any additional information to help with your decision?",
  },
]);


// Modal state for showing all messages
const showAllMessages = ref(false);
const showMessageTemplate = ref(false);

// Message input state
const newMessage = ref("");
const messageTextarea = ref(null);
const isSendingMessage = ref(false);

// Real messages state
const realMessages = ref([]);
const isLoadingMessages = ref(false);
const messagesError = ref(null);

// Initialize cache composables
const cache = useCache();
const buyerCardCache = useBuyerCardCache();

// Legacy cache reference for compatibility (will be removed)
const messageCache = ref(new Map());
const cacheExpireTime = cache.CACHE_CONFIG.MESSAGE_CACHE_EXPIRE_TIME;

// Use the buyers composable for formatting and utilities
const { formatTimestamp, getIntentColor, getIntentIcon } = useBuyers();

// Computed properties for styling and status
const cardBorderClass = computed(() => {
  // Check if AI analyzed data is complete
  const hasAnalyzedData =
    props.buyer.product && props.buyer.analyzedName && props.buyer.location;
  return hasAnalyzedData ? "border-complete" : "border-incomplete";
});

const statusClass = computed(() => {
  const hasAnalyzedData =
    props.buyer.product && props.buyer.analyzedName && props.buyer.location;
  return hasAnalyzedData ? "status-complete" : "status-incomplete";
});

const statusIcon = computed(() => {
  const hasAnalyzedData =
    props.buyer.product && props.buyer.analyzedName && props.buyer.location;
  return hasAnalyzedData ? "mdi:check-circle" : "mdi:alert-circle";
});

// Intent-based styling
const intentClass = computed(() => {
  return getIntentColor(props.buyer.intention);
});

const intentIcon = computed(() => {
  return getIntentIcon(props.buyer.intention);
});

// Username extraction
const username = computed(() => {
  // Extract username from buyerName or provide fallback
  if (props.buyer.buyerName && props.buyer.buyerName.includes(" ")) {
    return props.buyer.buyerName.toLowerCase().replace(/\s+/g, "_");
  }
  return props.buyer.buyerName?.toLowerCase() || "unknown_user";
});

// Buyer display information - prioritize actual social media data
const buyerDisplayName = computed(() => {
  // Get dynamic page name and ID for filtering
  const pageName = props.buyer.pageName || "CodeBuddy"; // Fallback to CodeBuddy
  const pageId = props.buyer.pageId || props.buyer.socialPageId;

  // Get real name from Facebook messages
  // Filter out page messages by checking both name and ID
  const messageUserName =
    realMessages.value.length > 0
      ? realMessages.value.find((msg) => {
          const isFromPage =
            msg.from?.name === pageName ||
            (pageId && msg.from?.id === pageId) ||
            msg.from?.name?.includes("Buddy"); // Keep as additional fallback
          return !isFromPage;
        })?.from?.name
      : null;

  // Priority order: real message name > sender_name (if not "Unknown User") > name (if not "Unknown User") > buyerName (if not "Unknown User") > fallback
  const displayName =
    messageUserName ||
    (props.buyer.sender_name !== "Unknown User"
      ? props.buyer.sender_name
      : null) ||
    (props.buyer.name !== "Unknown User" ? props.buyer.name : null) ||
    (props.buyer.buyerName !== "Unknown User" ? props.buyer.buyerName : null) ||
    "Unknown User";

  // Debug logging in development
  if (process.dev) {
    console.log("👤 Buyer Display Name Debug:", {
      messageUserName,
      sender_name: props.buyer.sender_name,
      name: props.buyer.name,
      buyerName: props.buyer.buyerName,
      finalDisplayName: displayName,
      availableKeys: Object.keys(props.buyer),
    });
  }

  return displayName;
});

const buyerProfilePicture = computed(() => {
  // Get user ID from Facebook messages for profile picture
  const messageUserInfo =
    realMessages.value.length > 0
      ? realMessages.value.find(
          (msg) =>
            !msg.from?.name?.includes("CodeBuddy") &&
            !msg.from?.name?.includes("Buddy")
        )
      : null;

  // Check if we have valid profile picture data from buyer entity
  const hasValidBuyerPic =
    props.buyer.profile_pic &&
    props.buyer.profile_pic !== "/favicon.ico" &&
    props.buyer.profile_pic !== "" &&
    !props.buyer.profile_pic.includes("null");

  const hasValidAvatar =
    props.buyer.avatar &&
    props.buyer.avatar !== "/favicon.ico" &&
    props.buyer.avatar !== "" &&
    !props.buyer.avatar.includes("null");

  // Try Facebook Graph API for real profile picture if we have user ID
  // Note: This often fails due to Facebook privacy restrictions (permission errors)
  let facebookProfilePic = null;
  if (messageUserInfo?.from?.id && messageUserInfo.from.id !== "null") {
    // Only try Facebook Graph API if we haven't already confirmed it doesn't work for this user
    const failedFacebookIds = JSON.parse(
      localStorage.getItem("failedFacebookIds") || "[]"
    );

    if (!failedFacebookIds.includes(messageUserInfo.from.id)) {
      facebookProfilePic = `https://graph.facebook.com/${messageUserInfo.from.id}/picture?type=small`;

      // Test if Facebook Graph API URL is accessible (optional optimization)
      if (process.client) {
        // Create a test image to check if the Facebook URL loads
        const testImg = new Image();
        testImg.onload = () => {
          console.log(
            "✅ Facebook Graph API profile picture is accessible:",
            facebookProfilePic
          );
        };
        testImg.onerror = () => {
          console.log(
            "❌ Facebook Graph API profile picture failed to load (adding to blacklist):",
            facebookProfilePic
          );
          // Add to failed list to avoid future attempts
          const currentFailed = JSON.parse(
            localStorage.getItem("failedFacebookIds") || "[]"
          );
          if (!currentFailed.includes(messageUserInfo.from.id)) {
            currentFailed.push(messageUserInfo.from.id);
            localStorage.setItem(
              "failedFacebookIds",
              JSON.stringify(currentFailed)
            );
          }
        };
        // Don't wait for this - just log for debugging
        testImg.src = facebookProfilePic;
      }
    } else {
      console.log(
        "🚫 Skipping Facebook Graph API for user (known to fail):",
        messageUserInfo.from.id
      );
    }
  }

  // Generate a user avatar based on name if we have it
  let generatedAvatar = null;
  if (buyerDisplayName.value && buyerDisplayName.value !== "Unknown User") {
    const initials = buyerDisplayName.value
      .split(" ")
      .map((name) => name.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);

    // Use UI Avatars service to generate a profile picture
    generatedAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
      buyerDisplayName.value
    )}&background=0084ff&color=fff&size=128`;
  }

  // Priority order: Valid buyer profile pic > Valid avatar > Generated avatar > Facebook Graph API (often fails) > fallback
  // Note: Facebook Graph API often fails due to privacy restrictions, so we prioritize generated avatars
  const profilePic =
    (hasValidBuyerPic ? props.buyer.profile_pic : null) ||
    (hasValidAvatar ? props.buyer.avatar : null) ||
    generatedAvatar ||
    facebookProfilePic ||
    "/favicon.ico";

  // Debug logging in development
  if (process.dev) {
    console.log("🖼️ Buyer Profile Picture Debug:", {
      messageUserInfo: messageUserInfo?.from,
      hasValidBuyerPic,
      hasValidAvatar,
      generatedAvatar,
      facebookProfilePic:
        facebookProfilePic || "Skipped (known to fail or no ID)",
      facebookPermissionIssue:
        "Facebook Graph API often returns permission errors (code 100, subcode 33)",
      buyerDisplayName: buyerDisplayName.value,
      profile_pic: props.buyer.profile_pic,
      avatar: props.buyer.avatar,
      finalProfilePic: profilePic,
      availableKeys: Object.keys(props.buyer),
    });
  }

  return profilePic;
});

// Messages to display - use real messages if available, otherwise fallback to buyer.messages
const displayMessages = computed(() => {
  if (realMessages.value.length > 0) {
    // Transform Facebook API messages to component format for Messenger-like display
    return realMessages.value
      .map((msg) => {
        // Dynamically identify page messages vs user messages
        // Looking at your data: CodeBuddy is the page, other names are users
        // We can identify the page by checking if sender appears in "to" field of other messages
        // Or by using a more robust approach - check buyer data for page info
        const pageName = props.buyer.pageName || "CodeBuddy"; // Fallback to CodeBuddy
        const pageId = props.buyer.pageId || props.buyer.socialPageId;

        const isFromPage =
          msg.from?.name === pageName || (pageId && msg.from?.id === pageId);

        const isFromUser = !isFromPage;

        const transformedMessage = {
          text: msg.message || "",
          isOwn: isFromPage, // Page messages are "own" messages (blue, right-aligned)
          timestamp: msg.created_time,
          sender: msg.from?.name || "Unknown",
          senderId: msg.from?.id,
          messageId: msg.id,
          senderEmail: msg.from?.email,
          // For styling - determine message type dynamically
          messageType: isFromPage ? "page" : "user",
          // Include user profile picture if available from API
          senderProfilePic: msg.from?.profile_pic || null,
          // Include attachments and stickers
          attachments: msg.attachments?.data || [],
          sticker:
            typeof msg.sticker === "string"
              ? { url: msg.sticker, id: null, pack: null }
              : msg.sticker || null,
          // Include original message data for debugging
          originalMessage: msg,
        };

        // Debug logging for stickers
        if (msg.sticker) {
          console.log("🎭 Sticker found in message:", {
            messageId: msg.id,
            originalSticker: msg.sticker,
            originalType: typeof msg.sticker,
            transformedSticker: transformedMessage.sticker,
            transformedType: typeof transformedMessage.sticker,
            stickerUrl: transformedMessage.sticker?.url,
          });
        }

        return transformedMessage;
      })
      .sort((a, b) => {
        // Sort by timestamp to show chronological order (oldest first)
        return new Date(a.timestamp) - new Date(b.timestamp);
      });
  } else if (props.buyer.messages && props.buyer.messages.length > 0) {
    // Use existing mock/processed messages
    return props.buyer.messages.map((message, index) => ({
      text: message,
      isOwn: index % 2 === 0, // Mock alternating pattern
      timestamp: null,
      sender: index % 2 === 0 ? "You" : buyerDisplayName.value,
      senderId: null,
      messageId: null,
      messageType: index % 2 === 0 ? "page" : "user",
    }));
  } else if (props.buyer.message) {
    // Single message fallback
    return [
      {
        text: props.buyer.message,
        isOwn: false,
        timestamp: null,
        sender: buyerDisplayName.value,
        senderId: null,
        messageId: null,
        messageType: "user",
      },
    ];
  }

  return [];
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

// Get appropriate avatar for message sender
function getMessageAvatar(message) {
  if (message.messageType === "page") {
    // Use Facebook Graph API to get page profile picture
    const pageId = props.buyer.pageId || props.buyer.socialPageId;
    return `https://graph.facebook.com/${pageId}/picture?type=small`;
  } else if (message.messageType === "user") {
    // Priority order for user avatars:
    // 1. Profile picture from API response (if available)
    // 2. Facebook Graph API using sender ID
    // 3. Buyer profile picture as fallback

    if (message.senderProfilePic) {
      console.log(
        "✅ Using profile picture from API response:",
        message.senderProfilePic
      );
      return message.senderProfilePic;
    }

    if (message.senderId) {
      console.log(
        "🔍 Attempting to load user avatar via Graph API for senderId:",
        message.senderId
      );

      // Try Facebook Graph API (may fail due to privacy restrictions)
      const graphApiUrl = `https://graph.facebook.com/${message.senderId}/picture?type=small`;
      return graphApiUrl;
    }

    // Fallback to buyer profile picture
    console.log("📷 Using buyer profile picture as fallback");
    return buyerProfilePicture.value;
  }
  // Default fallback
  return "/favicon.ico";
}
// Handle image loading errors
function handleImageError(event) {
  console.log("🖼️ Image loading failed, using fallback for:", event.target.src);

  const currentSrc = event.target.src;

  // Prevent infinite loops by tracking what we've already tried
  const triedSources = event.target.dataset.triedSources
    ? event.target.dataset.triedSources.split(",")
    : [];

  // If Facebook Graph API failed, try generated avatar
  if (
    currentSrc.includes("graph.facebook.com") &&
    !triedSources.includes("generated")
  ) {
    const generatedAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
      buyerDisplayName.value || "User"
    )}&background=0084ff&color=fff&size=128`;
    console.log("📷 Facebook Graph API failed, trying generated avatar");
    event.target.dataset.triedSources = [...triedSources, "facebook"].join(",");
    event.target.src = generatedAvatar;
    return;
  }

  // If UI Avatars failed, try buyer profile picture
  if (
    currentSrc.includes("ui-avatars.com") &&
    !triedSources.includes("profile_pic")
  ) {
    if (props.buyer.profile_pic && props.buyer.profile_pic !== "/favicon.ico") {
      console.log("📷 Generated avatar failed, trying buyer profile picture");
      event.target.dataset.triedSources = [...triedSources, "generated"].join(
        ","
      );
      event.target.src = props.buyer.profile_pic;
      return;
    }
  }

  // If buyer profile picture failed, try avatar
  if (
    currentSrc === props.buyer.profile_pic &&
    !triedSources.includes("avatar")
  ) {
    if (props.buyer.avatar && props.buyer.avatar !== "/favicon.ico") {
      console.log("📷 Buyer profile picture failed, trying avatar");
      event.target.dataset.triedSources = [...triedSources, "profile_pic"].join(
        ","
      );
      event.target.src = props.buyer.avatar;
      return;
    }
  }

  // Final fallback
  if (currentSrc !== "/favicon.ico") {
    console.log("🔄 Using final favicon fallback");
    event.target.dataset.triedSources = [...triedSources, "avatar"].join(",");
    event.target.src = "/favicon.ico";
  }
}

// Message functions
async function sendMessage() {
  if (!newMessage.value.trim() || isSendingMessage.value) return;

  const messageText = newMessage.value.trim();
  const recipientId =
    props.buyer.senderId || props.buyer.userId || props.buyer.psid;
  const pageAccessToken =
    props.buyer.pageAccessToken || props.buyer.access_token;

  // Validate required data
  if (!recipientId) {
    console.error("❌ Cannot send message: No recipient ID found");
    alert("Cannot send message: Missing recipient information");
    return;
  }

  if (!pageAccessToken) {
    console.error("❌ Cannot send message: No page access token found");
    alert("Cannot send message: Missing page access token");
    return;
  }

  // Set loading state
  isSendingMessage.value = true;

  // Clear input immediately for better UX
  const originalMessage = messageText;
  newMessage.value = "";

  // Reset textarea height
  nextTick(() => {
    if (messageTextarea.value) {
      messageTextarea.value.style.height = "auto";
    }
  });

  try {
    console.log("📤 Sending message to Facebook Messenger...", {
      recipientId,
      messageText: originalMessage,
      hasPageToken: !!pageAccessToken,
    });

    // Show typing indicator first
    await sendTypingIndicator(recipientId, pageAccessToken, "typing_on");

    // Send the actual message
    const response = await $fetch("/api/facebook/send/text", {
      method: "POST",
      body: {
        recipientId: recipientId,
        text: originalMessage,
        pageAccessToken: pageAccessToken,
      },
    });

    console.log("✅ Message sent successfully:", response);

    // Turn off typing indicator
    await sendTypingIndicator(recipientId, pageAccessToken, "typing_off");

    // Add the sent message to local display immediately for better UX
    const sentMessage = {
      text: originalMessage,
      isOwn: true,
      timestamp: new Date().toISOString(),
      sender: "You",
      senderId: "page",
      messageId: response.message_id,
      messageType: "page",
    };

    // Add to realMessages for immediate display
    realMessages.value.push(sentMessage);

    // Refresh messages after a short delay to get the actual message from Facebook
    setTimeout(() => {
      refreshMessages();
    }, 2000);
  } catch (error) {
    console.error("❌ Failed to send message:", error);

    // Restore the message text on error
    newMessage.value = originalMessage;

    // Show user-friendly error message
    let errorMessage = "Failed to send message. Please try again.";
    if (error.data?.message) {
      errorMessage = error.data.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    alert(`Error: ${errorMessage}`);

    // Turn off typing indicator on error
    try {
      await sendTypingIndicator(recipientId, pageAccessToken, "typing_off");
    } catch (typingError) {
      console.warn("⚠️ Failed to turn off typing indicator:", typingError);
    }
  } finally {
    // Clear loading state
    isSendingMessage.value = false;
  }
}

// Helper function to send typing indicators
async function sendTypingIndicator(recipientId, pageAccessToken, action) {
  try {
    await $fetch("/api/facebook/send/action", {
      method: "POST",
      body: {
        recipientId: recipientId,
        action: action,
        pageAccessToken: pageAccessToken,
      },
    });
    console.log(`✅ Typing indicator sent: ${action}`);
  } catch (error) {
    console.warn(`⚠️ Failed to send typing indicator (${action}):`, error);
    // Don't throw error for typing indicators - they're not critical
  }
}

// Helper function to send attachments (images, videos, etc.)
async function sendAttachment(
  attachmentType,
  attachmentUrl,
  isReusable = false
) {
  const recipientId =
    props.buyer.senderId || props.buyer.userId || props.buyer.psid;
  const pageAccessToken =
    props.buyer.pageAccessToken || props.buyer.access_token;

  if (!recipientId || !pageAccessToken) {
    console.error(
      "❌ Cannot send attachment: Missing recipient ID or page access token"
    );
    return;
  }

  try {
    console.log(`📎 Sending ${attachmentType} attachment...`);

    await sendTypingIndicator(recipientId, pageAccessToken, "typing_on");

    const response = await $fetch("/api/facebook/send/attachment", {
      method: "POST",
      body: {
        recipientId: recipientId,
        attachmentType: attachmentType,
        attachmentUrl: attachmentUrl,
        pageAccessToken: pageAccessToken,
        isReusable: isReusable,
      },
    });

    console.log("✅ Attachment sent successfully:", response);
    await sendTypingIndicator(recipientId, pageAccessToken, "typing_off");

    // Refresh messages to show the sent attachment
    setTimeout(() => {
      refreshMessages();
    }, 2000);

    return response;
  } catch (error) {
    console.error("❌ Failed to send attachment:", error);
    await sendTypingIndicator(recipientId, pageAccessToken, "typing_off");
    throw error;
  }
}

function addNewLine(event) {
  // Allow shift+enter to add new line without sending
  event.preventDefault();
  const textarea = event.target;
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  newMessage.value =
    newMessage.value.substring(0, start) +
    "\n" +
    newMessage.value.substring(end);
  nextTick(() => {
    textarea.selectionStart = textarea.selectionEnd = start + 1;
    adjustTextareaHeight();
  });
}

function adjustTextareaHeight() {
  if (messageTextarea.value) {
    messageTextarea.value.style.height = "auto";
    messageTextarea.value.style.height =
      Math.min(messageTextarea.value.scrollHeight, 120) + "px";
  }
}

// Add information functions
function addProduct(index) {
  // In a real app, this would open a modal or form to add product info
  console.log("Add product information for:", buyerDisplayName.value);
  console.log("Add product information for:", props.buyer.buyerName);
  // You could emit an event to parent component
  // $emit('add-product', props.buyer);
}

function addQuantity(index) {
  // In a real app, this would open a modal or form to add product info
  console.log("Add quantity information for:", props.buyer.buyerName);
  // You could emit an event to parent component
  // $emit('add-product', props.buyer);
}

function addLocation() {
  // In a real app, this would open a modal or form to add location info
  console.log("Add location information for:", buyerDisplayName.value);
  console.log("Add location information for:", props.buyer.buyerName);
  // You could emit an event to parent component
  // $emit('add-location', props.buyer);
}

function addPhone() {
  // In a real app, this would open a modal or form to add phone info
  console.log("Add phone information for:", buyerDisplayName.value);
  console.log("Add phone information for:", props.buyer.buyerName);
  // You could emit an event to parent component
  // $emit('add-phone', props.buyer);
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

function formatRealMessageTime(timestamp, index) {
  if (timestamp) {
    // Use actual timestamp from Facebook API
    const messageTime = new Date(timestamp);
    return messageTime.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } else {
    // Fallback to mock timestamp generation
    return formatMessageTime(index);
  }
}

// Get cached messages using the new cache system
function getCachedMessages(conversationId) {
  const cachedResult = cache.getMessages(conversationId);
  return cachedResult ? cachedResult.messages : null;
}

// Update cache with new messages using the new cache system
function updateMessageCache(conversationId, messages) {
  cache.setMessages(conversationId, messages);
}

// Fetch new messages since last fetch using enhanced caching
async function fetchNewMessages(conversationId, pageAccessToken) {
  const cachedResult = cache.getMessages(conversationId);

  if (!cachedResult) {
    // No cache, fetch all messages
    console.log(
      `📨 No cache found for ${conversationId}, fetching all messages`
    );
    return await fetchAllMessages(conversationId, pageAccessToken);
  }

  try {
    // Fetch messages since the latest cached message
    const sinceTime = new Date(cachedResult.lastMessageTime).toISOString();
    const { default: FacebookConversationsService } = await import(
      "~/service/FacebookConversationsService.js"
    );

    console.log(`🔄 Fetching incremental messages since ${sinceTime}`);

    const newMessages =
      await FacebookConversationsService.getConversationMessages(
        conversationId,
        pageAccessToken,
        true,
        sinceTime
      );

    // Track performance
    const { cachePerformanceMonitor } = await import(
      "~/composables/useCachePerformance.js"
    );
    cachePerformanceMonitor.recordFetchType("messages", true); // Incremental fetch

    if (newMessages && newMessages.length > 0) {
      // Use the cache's incremental update method
      const updated = cache.updateMessagesIncremental(
        conversationId,
        newMessages
      );

      if (updated) {
        // Get the updated messages from cache
        const updatedResult = cache.getMessages(conversationId);
        return updatedResult.messages;
      } else {
        return cachedResult.messages;
      }
    } else {
      console.log(`🔄 No new messages since last fetch`);
      // Update the lastFetchTime even if no new messages
      cache.updateMessagesIncremental(conversationId, []);
      return cachedResult.messages;
    }
  } catch (error) {
    console.warn(
      "⚠️ Incremental fetch failed, falling back to full fetch:",
      error
    );
    return await fetchAllMessages(conversationId, pageAccessToken);
  }
}

// Fetch all messages (fallback or initial fetch)
async function fetchAllMessages(conversationId, pageAccessToken) {
  const { default: FacebookConversationsService } = await import(
    "~/service/FacebookConversationsService.js"
  );

  console.log(`📨 Fetching all messages for conversation: ${conversationId}`);

  // Track performance
  const { cachePerformanceMonitor } = await import(
    "~/composables/useCachePerformance.js"
  );
  cachePerformanceMonitor.recordFetchType("messages", false); // Full fetch

  const messages = await FacebookConversationsService.getConversationMessages(
    conversationId,
    pageAccessToken,
    true // fetch all messages
  );

  return messages || [];
}

// Main fetch function with caching
async function fetchRealMessages(forceRefresh = false) {
  // Check if we have the necessary data
  const conversationId =
    props.buyer.conversationId || props.buyer.conversation_id;
  const pageAccessToken =
    props.buyer.pageAccessToken || props.buyer.access_token;

  console.log("🔍 Attempting to fetch messages with caching:", {
    conversationId,
    hasAccessToken: !!pageAccessToken,
    forceRefresh,
    hasCachedData: !!cache.getMessages(conversationId),
  });

  if (!conversationId) {
    console.warn(
      "❌ No conversation ID found for buyer. Available keys:",
      Object.keys(props.buyer)
    );
    return;
  }

  if (!pageAccessToken) {
    console.warn(
      "❌ No page access token found for buyer. Available keys:",
      Object.keys(props.buyer)
    );
    return;
  }

  try {
    isLoadingMessages.value = true;
    messagesError.value = null;

    let messages;

    if (!forceRefresh) {
      // Try to get cached messages first
      messages = getCachedMessages(conversationId);
    }

    if (!messages) {
      // No cached data or force refresh, fetch new messages
      if (forceRefresh) {
        console.log("� Force refresh requested, fetching all messages");
        messages = await fetchAllMessages(conversationId, pageAccessToken);
      } else {
        console.log("� No cached data, fetching with incremental support");
        messages = await fetchNewMessages(conversationId, pageAccessToken);
      }

      // Update cache with new messages
      updateMessageCache(conversationId, messages);
    }

    realMessages.value = messages || [];
    const cacheStatus = cache.getMessages(conversationId) ? "cached" : "fresh";
    console.log(
      `✅ Loaded ${realMessages.value.length} messages (${cacheStatus})`
    );
  } catch (error) {
    console.error("❌ Error fetching real messages:", error);
    messagesError.value = error.message || "Failed to fetch messages";
  } finally {
    isLoadingMessages.value = false;
  }
}

// Helper function to refresh messages (force refresh)
function refreshMessages() {
  console.log("🔄 Manually refreshing messages");
  fetchRealMessages(true);
}

// Update messages when buyer changes
watchEffect(() => {
  if (props.buyer?.conversationId || props.buyer?.conversation_id) {
    console.log("👁️ Buyer changed, fetching messages for:", props.buyer);
    fetchRealMessages(); // Will use cached data if available
  }
});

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

  // Fetch real messages when opening modal if not already loaded
  if (realMessages.value.length === 0 && !isLoadingMessages.value) {
    fetchRealMessages();
  }
}

function openTemplateMessage() {
  console.log("Opening template message modal");
  showMessageTemplate.value = true;
  document.body.style.overflow = "hidden";
  console.log("showMessageTemplate value:", showMessageTemplate.value);
}

function closeTemplateMessage() {
  showMessageTemplate.value = false;
  document.body.style.overflow = "";
}

function selectTemplate(template) {
  // Set the selected template message to the input field
  newMessage.value = template.message;
  // Close the template modal
  closeTemplateMessage();
  console.log("Selected template:", template.title);

  // Focus back to the message input
  nextTick(() => {
    if (messageTextarea.value) {
      messageTextarea.value.focus();
      adjustTextareaHeight();
    }
  });

  // Optionally auto-send the template (uncomment if you want automatic sending)
  // setTimeout(() => {
  //   sendMessage();
  // }, 500);
}

// Handle escape key
function handleEscapeKey(event) {
  if (event.key === "Escape") {
    if (showAllMessages.value) {
      closeModal();
    } else if (showMessageTemplate.value) {
      closeTemplateMessage();
    }
  }
}

// Cache management functions
function getCacheStats() {
  return cache.getCacheStats();
}

function clearAllCache() {
  cache.clearCache();
  console.log("🗑️ All caches cleared");
}

function invalidateCurrentConversation() {
  const conversationId =
    props.buyer.conversationId || props.buyer.conversation_id;
  if (conversationId) {
    cache.invalidateConversation(conversationId);
    console.log(`🗑️ Cache invalidated for conversation: ${conversationId}`);
  }
}

// Update messages when buyer changes
watchEffect(() => {
  if (props.buyer?.conversationId || props.buyer?.conversation_id) {
    fetchRealMessages(); // Will use cached data if available
  }
});

// Add/remove event listeners
onMounted(async () => {
  document.addEventListener("keydown", handleEscapeKey);

  // Cache current buyer card for faster future loads
  buyerCardCache.cacheBuyerCard(props.buyer);

  // Mark this buyer as viewed for smart caching
  buyerCardCache.smartCache.markAsViewed(props.buyer);

  // Expose cache functions for debugging in development
  if (process.dev && process.client) {
    import("~/composables/useCachePerformance.js").then(
      ({ cachePerformanceMonitor, initPerformanceMonitoring }) => {
        // Initialize performance monitoring
        initPerformanceMonitoring();

        window.cacheDebug = {
          getStats: getCacheStats,
          clear: clearAllCache,
          invalidate: invalidateCurrentConversation,
          cache: cache,
          buyerCache: buyerCardCache,
          performance: cachePerformanceMonitor,
          showReport: () => cachePerformanceMonitor.logSummary(),
        };

        // Auto-show performance report on page load
        setTimeout(() => {
          console.log(
            "💡 Tip: Use window.cacheDebug.showReport() to see cache performance"
          );
        }, 2000);
      }
    );
  }

  // Auto-fetch real messages if conversation ID and access token are available
  if (
    (props.buyer.conversationId || props.buyer.conversation_id) &&
    (props.buyer.pageAccessToken || props.buyer.access_token)
  ) {
    console.log(
      "Auto-fetching messages for conversation:",
      props.buyer.conversationId || props.buyer.conversation_id
    );
    fetchRealMessages();
  }

  console.log("Buyer:", props.buyer);
  console.log("Orders:", props.orders);
});

onUnmounted(() => {
  document.removeEventListener("keydown", handleEscapeKey);
  // Clean up body scroll state
  document.body.style.overflow = "";

  // Clean up performance monitoring
  if (process.dev && process.client) {
    import("~/composables/useCachePerformance.js").then(
      ({ stopPerformanceMonitoring }) => {
        stopPerformanceMonitoring();
      }
    );
  }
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

.add-info-btn {
  display: flex;
  align-items: center;
  gap: 3px;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 12px;
  padding: 3px 8px;
  font-size: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-left: 4px;
  white-space: nowrap;
}

.add-info-btn:hover {
  background-color: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(59, 130, 246, 0.3);
}

.add-info-btn:active {
  transform: translateY(0);
  box-shadow: 0 1px 2px rgba(59, 130, 246, 0.3);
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
  font-size: 11px;
  line-height: 1.5;
  margin: 0 0 8px 0;
}

/* Text color for seller messages (white text on blue background) */
.message-bubble-wrapper.is-own-message .message-text {
  color: white;
}

/* Text color for buyer's messages (black text on gray background) */
.message-bubble-wrapper:not(.is-own-message) .message-text {
  color: #1f2937;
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
  margin-bottom: 8px;
  display: flex;
  align-items: flex-start;
}

.message-bubble-wrapper.is-own-message {
  justify-content: flex-end;
}

/* CodeBuddy messages (blue background, right aligned) */
.message-bubble-wrapper.is-own-message .message-bubble {
  background-color: #0084ff;
  color: white;
  margin-left: 40px;
}

/* Jamiez messages (gray background, left aligned) */
.message-bubble-wrapper:not(.is-own-message) .message-bubble {
  background-color: #e4e6ea;
  color: #1c1e21;
  margin-right: 40px;
}

.message-bubble {
  max-width: 70%;
  border-radius: 18px;
  padding: 8px 12px;
  box-shadow: 0 1px 1px rgba(0, 0, 0, 0.1);
  font-size: 14px;
  line-height: 1.4;
  word-wrap: break-word;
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
  min-height: 40px;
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
  resize: none;
  font-family: inherit;
  line-height: 1.4;
  min-height: 20px;
  max-height: 120px;
  overflow-y: auto;
  word-wrap: break-word;
  white-space: pre-wrap;
}

.message-input::placeholder {
  color: #6b7280;
}

.send-button {
  background-color: #3b82f6 !important;
  color: white !important;
  border: none !important;
  border-radius: 50% !important;
  width: 24px !important;
  height: 24px !important;
  min-width: 24px !important;
  min-height: 24px !important;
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

.template-button {
  /* background-color: #6b7280 !important; */
  background-color: #366fe0 !important;
  color: white !important;
  border: none !important;
  border-radius: 50% !important;
  width: 24px !important;
  height: 24px !important;
  min-width: 24px !important;
  min-height: 24px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  cursor: pointer !important;
  transition: all 0.2s ease !important;
  flex-shrink: 0 !important;
  z-index: 10;
  position: relative;
  margin-right: 4px;
}

.template-button:hover {
  background-color: #4b5563 !important;
  transform: scale(1.05) !important;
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

/* Modal Message Chat Styling */
.message-bubble-wrapper-modal {
  margin-bottom: 10px;
  display: flex;
  align-items: flex-start;
}

.message-bubble-wrapper-modal.is-own-message-modal {
  justify-content: flex-end;
}

/* CodeBuddy messages in modal (blue background, right aligned) */
.message-bubble-wrapper-modal.is-own-message-modal .message-bubble-modal {
  background-color: #0084ff;
  color: white;
  margin-left: 60px;
}

/* Jamiez messages in modal (gray background, left aligned) */
.message-bubble-wrapper-modal:not(.is-own-message-modal) .message-bubble-modal {
  background-color: #e4e6ea;
  color: #1c1e21;
  margin-right: 60px;
}

.message-bubble-modal {
  max-width: 75%;
  border-radius: 18px;
  padding: 10px 14px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  font-size: 15px;
  line-height: 1.4;
  word-wrap: break-word;
}

.message-header-modal {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.message-avatar-modal {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.message-info-modal {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.message-sender-modal {
  font-size: 12px;
  font-weight: 600;
  opacity: 0.8;
}

.message-timestamp-modal {
  font-size: 11px;
  opacity: 0.6;
}

.message-content-modal {
  margin-top: 4px;
}

.message-text-modal {
  font-size: 15px;
  line-height: 1.5;
  margin: 0;
}

/* Text color for your messages in modal (white text on blue background) */
.message-bubble-wrapper-modal.is-own-message-modal .message-text-modal {
  color: white;
}

/* Text color for buyer's messages in modal (black text on gray background) */
.message-bubble-wrapper-modal:not(.is-own-message-modal) .message-text-modal {
  color: #1f2937;
}

/* Message Template Modal Styling */
.template-item {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.template-item:hover {
  background-color: #f1f5f9;
  border-color: #3b82f6;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(59, 130, 246, 0.1);
}

.template-header {
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 6px;
}

.template-title {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  flex: 1;
}

.template-category {
  font-size: 10px;
  font-weight: 500;
  background-color: #dbeafe;
  color: #1e40af;
  padding: 2px 6px;
  border-radius: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.template-preview {
  font-size: 12px;
  color: #6b7280;
  line-height: 1.4;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Legacy modal styling (keeping for fallbacks) */
.message-item-modal {
  margin-bottom: 12px;
}

.message-item-modal:last-child {
  margin-bottom: 0;
}

/* Sticker styles */
.message-sticker {
  margin: 4px 0;
  padding: 4px;
}

.sticker-image {
  max-width: 120px;
  max-height: 120px;
  border-radius: 8px;
}

.message-sticker-modal {
  margin: 6px 0;
  padding: 4px;
}

.sticker-image-modal {
  max-width: 150px;
  max-height: 150px;
  border-radius: 8px;
}

/* Attachment styles */
.message-attachments {
  margin: 6px 0;
}

.attachment-item {
  margin: 4px 0;
}

.attachment-image {
  margin: 4px 0;
}

.attachment-img {
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.attachment-img:hover {
  transform: scale(1.02);
}

.attachment-video {
  margin: 4px 0;
}

.attachment-video-player {
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
}

.attachment-audio {
  margin: 4px 0;
}

.attachment-audio-player {
  width: 200px;
  height: 32px;
}

.attachment-file {
  margin: 4px 0;
}

.attachment-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background-color: #f3f4f6;
  border-radius: 6px;
  text-decoration: none;
  color: #374151;
  font-size: 12px;
  transition: background-color 0.2s ease;
}

.attachment-link:hover {
  background-color: #e5e7eb;
  text-decoration: none;
}

.attachment-generic {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  color: #6b7280;
  font-size: 12px;
}

/* Modal attachment styles */
.message-attachments-modal {
  margin: 8px 0;
}

.attachment-item-modal {
  margin: 6px 0;
}

.attachment-image-modal {
  margin: 6px 0;
}

.attachment-img-modal {
  max-width: 300px;
  max-height: 300px;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.attachment-img-modal:hover {
  transform: scale(1.02);
}

.attachment-video-modal {
  margin: 6px 0;
}

.attachment-video-player-modal {
  max-width: 300px;
  max-height: 300px;
  border-radius: 8px;
}

.attachment-audio-modal {
  margin: 6px 0;
}

.attachment-audio-player-modal {
  width: 250px;
  height: 36px;
}

.attachment-file-modal {
  margin: 6px 0;
}

.attachment-link-modal {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background-color: #f3f4f6;
  border-radius: 8px;
  text-decoration: none;
  color: #374151;
  font-size: 14px;
  transition: background-color 0.2s ease;
}

.attachment-link-modal:hover {
  background-color: #e5e7eb;
  text-decoration: none;
}

.attachment-generic-modal {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  color: #6b7280;
  font-size: 14px;
}

/* Cache status indicator */
.cache-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #f0f9ff;
  border: 1px solid #0ea5e9;
  border-radius: 4px;
  padding: 2px 6px;
  font-size: 10px;
  color: #0ea5e9;
  margin-left: 8px;
}

.cache-count {
  font-weight: 600;
  min-width: 12px;
  text-align: center;
}

/* Enhanced message loading states */
.messages-loading {
  opacity: 0.7;
  pointer-events: none;
}

.messages-fresh {
  animation: fadeInScale 0.3s ease-out;
}

@keyframes fadeInScale {
  0% {
    opacity: 0;
    transform: scale(0.95);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

/* Cache status animations */
.cache-indicator {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

/* Improved sticker debug styles (remove red border after debugging) */
.message-sticker {
  margin: 4px 0;
  /* Remove this after debugging: border: 2px solid red; */
  padding: 4px;
}

.message-sticker-modal {
  margin: 6px 0;
  /* Remove this after debugging: border: 2px solid blue; */
  padding: 4px;
}
</style>
