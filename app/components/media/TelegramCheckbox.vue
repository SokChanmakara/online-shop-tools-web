<script setup> 
const { data: bot, error: botError, pending: botPending } = await useFetch('/api/telegram-bot/me')
const { data: chats, error, pending } = await useFetch('/api/telegram-bot/chats');
const selectedChats = ref([]);

const mediaStore = useMediaStore();
const { telegramChecked, selectedPhotos } = storeToRefs(mediaStore);
// Wrap the ref in a computed to make it writable via v-model
const telegramModel = computed({
  get: () => telegramChecked.value,
  set: (val) => (telegramChecked.value = val),
})

const toggleTelegram = () => { 
  telegramChecked.value = !telegramChecked.value
}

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



</script>

<template>
    <div class="flex justify-between">
          <!-- Left: Parent + child checkboxes -->
        <div class="flex flex-col gap-2">
            <!-- Parent Checkbox with Refresh Button -->
            <div class="flex items-center gap-2">
                <label class="flex items-center gap-2 font-medium">
                    <input v-model="telegramChecked" type="checkbox" class="scale-125" /> 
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
                  @click="selectedChats.push(chat)"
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
        <p>chats selected</p>
        <p>{{ selectedChats.length }}</p>

      <button type="button" @click="sendPhotos">SEND TO TELEGRAM</button>
</template>