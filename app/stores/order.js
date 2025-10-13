import { defineStore } from "pinia";

export const useOrderStore = defineStore("order", () => {
  // const order = ref<CreateOrderDto[]> ([])
  const order = ref([]);

  return { order };
});
