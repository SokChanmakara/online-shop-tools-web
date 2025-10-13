import { defineStore } from "pinia";

export const useBuyerStore = defineStore("buyer", () => {
  // const buyer = ref<CreateBuyerDto[]> ([])
  const buyer = ref([]);

  return { buyer };
});
