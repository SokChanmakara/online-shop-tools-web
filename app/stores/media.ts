export const useMediaStore = defineStore('mediaStore', () => {
    const telegramChecked = ref(false);


    const clearAllMedia = () => {
        selectedPhotos.value = [];
        selectedVideos.value = [];
    }

    const activeText = ref('');
    const selectedPhotos = ref([]);
    const selectedVideos = ref([]);

    const removeMedia = (index: number, file: File) => {
        if (file.type.startsWith('image/')) {
            // Remove from photos
            selectedPhotos.value.splice(index, 1)
        } else if (file.type.startsWith('video/')) {
            // Remove from videos
            selectedVideos.value.splice(index, 1)
        }
    }


    return {
        telegramChecked,
        selectedPhotos,
        selectedVideos,
        activeText,
        clearAllMedia,
        removeMedia
    }

})