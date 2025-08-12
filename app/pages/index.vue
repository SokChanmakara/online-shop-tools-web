<template>
  <div class="w-full">
    <!-- Stats Section -->
    <h1 class="text-2xl font-bold text-dark mb-6">Dashboard</h1>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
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

    <!-- Quick Action Section -->
    <h1 class="text-2xl font-bold text-dark mb-6">Quick Action</h1>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-11">
      <AppQuickAction v-for="(action, index) in actions" :key="index">
        <!-- Icon Circle -->
        <div
          class="w-10 h-10 flex items-center justify-center rounded-full mb-4"
          :class="action.iconBg"
        >
          <Icon :name="action.icon" class="text-white" size="20" />
        </div>

        <!-- Title -->
        <h2 class="text-lg font-semibold text-gray-800 mb-2">
          {{ action.title }}
        </h2>

        <!-- Description -->
        <p class="text-sm text-gray-500 mb-6">
          {{ action.description }}
        </p>

        <!-- Button -->
        <div
          class="bg-blue-500 text-white px-4 py-2 rounded-lg font-medium shadow-sm hover:bg-blue-600 active:scale-95 hover:-translate-y-1 transition-all duration-200"
        >
          {{ action.buttonText }}
        </div>
      </AppQuickAction>
    </div>
  </div>
</template>

<script setup>
const actions = [
  {
    icon: "ep:plus",
    iconBg: "bg-blue-500",
    title: "Create Post",
    description: "Share updates about your product and engage with customers",
    buttonText: "Get Started",
  },
  {
    icon: "majesticons:phone",
    iconBg: "bg-blue-500",
    title: "Contact Supplier",
    description: "Reach out to Suppliers for inventory management",
    buttonText: "Get Started",
  },
  {
    icon: "material-symbols-light:book-ribbon",
    iconBg: "bg-blue-500",
    title: "Generate Report",
    description: "Create detailed analytics and accounting reports",
    buttonText: "Get Started",
  },
];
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
