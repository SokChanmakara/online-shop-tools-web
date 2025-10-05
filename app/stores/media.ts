export const useMediaStore = defineStore('mediaStore', () => {
    const telegramChecked = ref(false);

    const selectedPhotos = ref([]);


    return {
        telegramChecked,
        selectedPhotos,
    }

})