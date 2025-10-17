<script setup> 
const { data: bot, error: botError, pending: botPending } = await useFetch('/api/telegram-bot/me')
const { data: chats, error, pending } = await useFetch('/api/telegram-bot/chats');


const selectedChats = ref([]);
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
    selectedChats.value = [...chats.value];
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
                    Telegram ({{ bot.username ?? '' }})

                    {{ telegramChecked }}
                </label>
            </div>

            <!-- Child Pages -->
            <div class="ml-6 flex flex-col gap-1">
              <!-- Loading state -->
              <div v-if="pending" class="text-gray-500 text-sm">
                Loading pages...
              </div>

              <!-- Error state -->
              <div v-else-if="error" class="text-red-500 text-sm">
                {{ error }}
              </div>

              <!-- Pages list -->
              <label
                v-for="chat in chats"
                :key="chat.id"
                class="flex items-center gap-2"
              >
                <input
                  type="checkbox"
                  :value="chat.id"
                  :checked="isSelected(chat)"
                  @click="toggleChat(chat)"
                />
                {{ chat.title }}
              </label>

              <!-- No pages message -->
              <div
                v-if="chats.length === 0"
                class="text-gray-500 text-sm"
              >
                No Chats available
              </div>

            </div>
            
          </div>
        </div>

        <p>media store</p>
        <p>photos</p>
        <p>{{ mediaStore.selectedPhotos.length }}</p>
                <p>videos</p>
        <p>{{ mediaStore.selectedVideos.length }}</p>
        <p>chats selected</p>
        <p>{{ selectedChats.length }}</p>
        <p> {{ selectedChats }}</p>

        <p>{{ mediaStore.activeText }}</p>
        <p>{{  }}</p>

      <!-- <button type="button" @click="sendPhotos">SEND TO TELEGRAM</button> -->

      <MediaPostButton>
        <button
          type="button"
          class="bg-blue-500 px-[50px] h-[40px] text-white rounded-md disabled:bg-gray-400 disabled:cursor-not-allowed"
          @click="onClicked"
          :disabled="isSending || !canPost"
        >
          <span > {{ isSending ? "Posting..." : "Post to Telegram"}} </span>
        </button>
      </MediaPostButton>

</template>