<script setup> 
const telegramBot = await $fetch('/api/telegram-bot/me')

</script>

<template>
    <div>
        <label class="flex items-center gap-2 font-medium">
            <input type="checkbox" class="scale-125" /> 
            <Icon name="uil:telegram" style="color: inherit" class="scale-125" />
            Telegram ({{ telegramBot.username ?? '' }})
        </label>
    </div>
</template>