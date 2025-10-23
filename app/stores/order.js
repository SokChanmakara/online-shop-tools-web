import { defineStore } from "pinia";
import { ref } from "vue";

export const useOrderStore = defineStore("order", () => {
  // const order = ref<CreateOrderDto[]> ([])
  const orders = ref([]);

  return { orders };
});
