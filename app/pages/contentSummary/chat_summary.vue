<template>
  <div>
    <h1 class="text-xl sm:text-2xl font-bold text-dark mb-4 sm:mb-6">Chat Summary</h1>
  </div>
  <div class="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
    <ContentSummaryCard
      v-for="(user, i) in info"
      :key="i"
      :username="user.username"
      :contents="user.contents"
      @accept="handleAccept"
      @preparing="handlePreparing"
      @finished="handleFinished"
      @reject="handleReject"
      @contact="handleContact"
    />
  </div>
</template>

<script setup>
const info = [
  {
    username: "John Doe",
    contents: [
      { product: "Product A", quantity: 2, phone: "099 999 999", location: "Phnom Penh", link: "#", orderedAt: "13/08/2025 13:10", message: "I wanna go home and watch some anime right now.", origin: '#' },
    ]
  },
  {
    username: "Jane Smith",
    contents: [
      { product: "Product A", quantity: 2, phone: "099 999 999", location: "Phnom Penh", link: "#", orderedAt: "13/08/2025 13:10", message: "Handle with care" },
      { product: "Product A", quantity: 2, phone: "099 999 999", location: "Phnom Penh", link: "#", orderedAt: "13/08/2025 13:10", message: "Handle with care" },
      { product: "Product A", quantity: 2, phone: "099 999 999", location: "Phnom Penh", link: "#", orderedAt: "13/08/2025 13:10", message: "I wanna go home and watch some anime right now.", origin: '#' },
    ]
  },
  {
    username: "Jane Smith",
    contents: [
      { product: "Product A", quantity: 2, phone: "099 999 999", location: "Phnom Penh", link: "#", orderedAt: "13/08/2025 13:10", message: "Handle with care" },
      { product: "Product A", quantity: 2, phone: "099 999 999", location: "Phnom Penh", link: "#", orderedAt: "13/08/2025 13:10", message: "Handle with care" },
    ]
  }
];

const handleAccept = (order) => alert(`Accepting: ${order.product}`);
const handlePreparing = (order) => alert(`Preparing: ${order.product}`);
const handleFinished = (order) => alert(`Finished: ${order.product}`);
const handleReject = (order) => alert(`Rejected: ${order.product}`);
const handleContact = (order) => alert(`Contacting: ${order.phone}`);
</script>

