export function useTelegramApi() {

    async function sendPhotos(chatId, photoUrls, photoFiles) {
        const formData = new FormData()
        formData.append('chatId', chatId)

        // Append photo URLs (string array)
        photoUrls.forEach(url => formData.append('photoUrls[]', url))

        // Append photo files (File objects)
        photoFiles.forEach(file => formData.append('photoFiles', file))

        await $fetch('/api/telegram-bot/send-photo-many', {
            method: 'POST',
            body: formData
        })
    }

    return {
        sendPhotos
    }

}