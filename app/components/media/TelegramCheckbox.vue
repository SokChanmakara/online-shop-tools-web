<script setup> 
const { data: bot, error: botError, pending: botPending } = await useFetch('/api/telegram-bot/me')
const { data: chats, error, pending } = await useFetch('/api/telegram-bot/chats');


const selectedChats = defineModel('selectedChats', { default: [] });

// reset when refreshing the page
onMounted(()=> {
  selectedChats.value = [];
})

const canPost = computed(() => {
  return selectedChats.value.length > 0 
  && (mediaStore.activeText.length > 0 
      || mediaStore.selectedPhotos.length > 0 
      || mediaStore.selectedPhotos.length > 0
    )
})

const toggleChat = (chat) => {
  const index = selectedChats.value.findIndex(c => c.chatId === chat.chatId)

  if (index === -1) {
    // Not selected → add it
    selectedChats.value.push(chat)
  } else {
    // Already selected → remove it
    selectedChats.value.splice(index, 1)
  }
}

const toggleAllChats = () => {
  if(selectedChats.value.length > 0 ) {
    selectedChats.value = [];
  } else {
    selectedChats.value = Array.isArray(chats.value) ? [...chats.value] : [];
  }
}

const mediaStore = useMediaStore();
// const { telegramChecked, selectedPhotos } = storeToRefs(mediaStore);
// const toggleTelegram = () => { 
//   telegramChecked.value = !telegramChecked.value
// }

const isTelegramChecked = computed(() => {
  return selectedChats.value.length > 0;
})

// Filter chats by type
const groupChats = computed(() => {
  if (!chats.value || !Array.isArray(chats.value)) return [];
  return chats.value.filter(chat => chat.type === 'group' || chat.type === 'supergroup');
});

const privateChats = computed(() => {
  if (!chats.value || !Array.isArray(chats.value)) return [];
  return chats.value.filter(chat => chat.type === 'private');
});

const channelChats = computed(() => {
  if (!chats.value || !Array.isArray(chats.value)) return [];
  return chats.value.filter(chat => chat.type === 'channel');
});





const isSending = ref(false)
const sendPhotos = async () => {
      console.log("SENDING PHOTOS")
      const formData = new FormData()
      selectedChats.value.forEach((chat) => {
        formData.append('chatIds', chat.chatId)
      })
      mediaStore.selectedPhotos.forEach((file) => {
        formData.append('photos', file); // 'photos' can be repeated
      });

      
      try {
        const res = await $fetch('/api/telegram-bot/send-photo-many-to-chats', {
          method: 'POST',
          body: formData,
        });
        console.log('Response:', res);
      } catch (err) {
        console.error('Error sending photos:', err);
      }
}


const sendVideosFromMediaStore = async () => {
  for(const chat of selectedChats.value) {
    for(const video of mediaStore.selectedVideos) {
      await sendVideo(chat.chatId, video)
    }
  }
}

const sendVideo = async (chatId, video) => {
      console.log("SENDING VIDEO")
      const formData = new FormData()
      formData.append('chatId', chatId)
      formData.append('video', video); // 'photos' can be repeated  
      try {
        const res = await $fetch('/api/telegram-bot/send-video', {
          method: 'POST',
          body: formData,
        });
        console.log('Response:', res);
      } catch (err) {
        console.error('Error sending photos:', err);
      }
}

const sendMessage = async () => {
      console.log("SENDING MESSAGE")
      const formData = new FormData()


      const chatIds = selectedChats.value.map((c) => c.chatId);

      
      console.log(formData)
      try {
        const res = await $fetch('/api/telegram-bot/send-message-to-chats', {
          method: 'POST',
          body: {
            chatIds: chatIds,
            message: mediaStore.activeText
          },
        });
        console.log('Response:', res);
      } catch (err) {
        console.error('Error sending photos:', err);
      }
}

const onClicked = async () => {
  if(isSending.value) return; 

  isSending.value = true;

  if(mediaStore.activeText.length > 0) {
    await sendMessage()
  }
  
  if(mediaStore.selectedPhotos.length > 0) {
    await sendPhotos()
  }

  if(mediaStore.selectedVideos.length > 0) {
    await sendVideosFromMediaStore();
  }

  isSending.value = false;
}

// Expose the posting function to parent component
defineExpose({
  postToTelegram: onClicked,
  hasSelectedChats: computed(() => selectedChats.value.length > 0)
})

const isSelected = (chat) => {
  const exist =  selectedChats.value.find((c) => c.chatId === chat.chatId);
  if(exist) {
    return true 
  }

  return false
}



</script>

<template>
    <div class="flex justify-between">
          <!-- Left: Parent + child checkboxes -->
        <div class="flex flex-col gap-2">
            <!-- Parent Checkbox with Refresh Button -->
            <div class="flex items-center gap-2">
                <label class="flex items-center gap-2 font-medium">
                    <input v-model="isTelegramChecked" type="checkbox" class="scale-125" @click="toggleAllChats"/> 
                    <Icon name="uil:telegram" style="color: inherit" class="scale-125" />
                    Telegram ({{ bot?.username ?? '' }})
                    <span v-if="selectedChats.length > 0" class="text-sm text-blue-600">
                      ({{ selectedChats.length }} selected)
                    </span>
                </label>
            </div>

            <!-- Child Pages -->
            <div class="ml-6 flex flex-col gap-1">
              <!-- Loading state -->
              <div v-if="pending" class="text-gray-500 text-sm">
                Loading chats...
              </div>

              <!-- Error state -->
              <div v-else-if="error" class="text-red-500 text-sm">
                {{ error }}
              </div>

              <!-- Groups Section -->
              <div v-if="groupChats.length > 0" class="mb-2">
                <div class="text-xs font-semibold text-gray-600 mb-1">Groups ({{ groupChats.length }})</div>
                <label
                  v-for="chat in groupChats"
                  :key="chat.chatId"
                  class="flex items-center gap-2"
                >
                  <input
                    type="checkbox"
                    :value="chat.chatId"
                    :checked="isSelected(chat)"
                    @click="toggleChat(chat)"
                  />
                  <span class="flex items-center gap-1">
                    <Icon name="mdi:account-group" class="w-4 h-4 text-blue-500" />
                    {{ chat.title }}
                  </span>
                </label>
              </div>

              <!-- Channels Section -->
              <div v-if="channelChats.length > 0" class="mb-2">
                <div class="text-xs font-semibold text-gray-600 mb-1">Channels ({{ channelChats.length }})</div>
                <label
                  v-for="chat in channelChats"
                  :key="chat.chatId"
                  class="flex items-center gap-2"
                >
                  <input
                    type="checkbox"
                    :value="chat.chatId"
                    :checked="isSelected(chat)"
                    @click="toggleChat(chat)"
                  />
                  <span class="flex items-center gap-1">
                    <Icon name="mdi:bullhorn" class="w-4 h-4 text-purple-500" />
                    {{ chat.title }}
                  </span>
                </label>
              </div>

              <!-- Private Chats Section -->
              <div v-if="privateChats.length > 0">
                <div class="text-xs font-semibold text-gray-600 mb-1">Private Chats ({{ privateChats.length }})</div>
                <label
                  v-for="chat in privateChats"
                  :key="chat.chatId"
                  class="flex items-center gap-2"
                >
                  <input
                    type="checkbox"
                    :value="chat.chatId"
                    :checked="isSelected(chat)"
                    @click="toggleChat(chat)"
                  />
                  <span class="flex items-center gap-1">
                    <Icon name="mdi:account" class="w-4 h-4 text-green-500" />
                    {{ chat.title }}
                  </span>
                </label>
              </div>

              <!-- No chats message -->
              <div
                v-if="chats && chats.length === 0"
                class="text-gray-500 text-sm"
              >
                No Chats available
              </div>

            </div>
            
          </div>
        </div>

</template>