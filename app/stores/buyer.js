import { defineStore } from "pinia";
import { ref } from "vue";

export const useBuyerStore = defineStore("buyer", () => {
  // Store for a single buyer object
  const buyer = ref({});
  
  // Method to set buyer data
  const setBuyer = (buyerData) => {
    buyer.value = buyerData;
  };

  return { buyer, setBuyer };
});
