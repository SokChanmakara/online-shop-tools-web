<template>
  <div class="w-full">
    <h1 class="text-2xl font-bold text-dark mb-6">Dashboard</h1>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <AppStatCard v-for="(stat, index) in stats" :key="index">
        <div class="flex flex-col space-y-2">
          <p class="text-dark text-sm font-medium mb-4">{{ stat.title }}</p>
          <div class="flex items-center space-x-2">
            <Icon :name="stat.icon" :class="stat.iconClass" />
            <span class="text-dark text-2xl font-bold leading-none">
              {{ stat.value }}
            </span>
          </div>
          <p :class="stat.changeClass">{{ stat.change }}</p>
        </div>
      </AppStatCard>
    </div>
  </div>
</template>

<script setup>
const stats = [
  {
    title: "TOTAL REVENUE",
    icon: "mdi:currency-usd",
    iconClass: "text-green-600 text-2xl flex-shrink-0",
    value: "12,000",
    change: "+ 12% from last month",
    changeClass: "text-green-600 text-sm",
  },
  {
    title: "CUSTOMERS",
    icon: "majesticons:user",
    iconClass: "text-blue-600 text-2xl flex-shrink-0",
    value: "2,350",
    change: "+ 5% from last month",
    changeClass: "text-green-600 text-sm",
  },
  {
    title: "ACTIVE ORDERS",
    icon: "mdi:shopping",
    iconClass: "text-orange-600 text-2xl flex-shrink-0",
    value: "1,234",
    change: "- 2% from last month",
    changeClass: "text-red-600 text-sm",
  },
  {
    title: "TOTAL PRODUCTS",
    icon: "mdi:package-variant",
    iconClass: "text-purple-600 text-2xl flex-shrink-0",
    value: "456",
    change: "+ 8% from last month",
    changeClass: "text-green-600 text-sm",
  },
];
</script>
