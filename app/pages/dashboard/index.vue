<template>
  <div class="w-full px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20">
    <!-- Header with Logout -->
    <div class="flex justify-between items-center mb-4 sm:mb-6">
      <h1 class="text-xl sm:text-2xl font-bold text-dark">
        Dashboard
      </h1>
      
    </div>
    
    <!-- Stats Section -->
    <div
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-12"
    >
      <ClientOnly>
        <AppStatCard v-for="(stat, index) in stats" :key="index">
          <div class="flex flex-col space-y-2">
            <p class="text-dark text-xs sm:text-sm font-medium mb-2 sm:mb-4">
              {{ stat.title }}
            </p>
            <div class="flex items-center space-x-2">
              <Icon :name="stat.icon" :class="stat.iconClass" />
              <span class="text-dark text-xl sm:text-2xl font-bold leading-none">
                {{ stat.value }}
              </span>
            </div>
            <p :class="stat.changeClass" class="text-xs sm:text-sm">
              {{ stat.change }}
            </p>
          </div>
        </AppStatCard>
        <template #fallback>
          <!-- Stats skeleton -->
          <div v-for="n in 4" :key="n" class="bg-gray-200 p-6 rounded-lg animate-pulse">
            <div class="h-4 bg-gray-300 rounded mb-4"></div>
            <div class="h-8 bg-gray-300 rounded mb-2"></div>
            <div class="h-3 bg-gray-300 rounded w-3/4"></div>
          </div>
        </template>
      </ClientOnly>
    </div>

    <!-- Quick Action Section -->
    <h1 class="text-2xl font-bold text-dark mb-6">Quick Action</h1>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <ClientOnly>
        <AppQuickAction v-for="(action, index) in actions" :key="index">
          <!-- Icon Circle -->
          <div
            class="w-12 h-12 flex items-center justify-center rounded-full mb-4"
            :class="action.iconBg"
          >
            <Icon :name="action.icon" class="w-6 h-6 text-blue-500" size="20" />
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
            class="bg-blue-500 text-white px-4 py-2 rounded-lg font-medium shadow-sm hover:bg-blue-600 active:scale-95 hover:-translate-y-1 transition-all duration-100"
          >
            {{ action.buttonText }}
          </div>
        </AppQuickAction>
        <template #fallback>
          <!-- Quick action skeleton -->
          <div v-for="n in 3" :key="n" class="bg-gray-200 p-6 rounded-lg animate-pulse">
            <div class="w-12 h-12 bg-gray-300 rounded-full mb-4"></div>
            <div class="h-6 bg-gray-300 rounded mb-2"></div>
            <div class="h-4 bg-gray-300 rounded mb-6"></div>
            <div class="h-10 bg-gray-300 rounded"></div>
          </div>
        </template>
      </ClientOnly>
    </div>

    <!-- SUMMARY CARDS -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
      <ClientOnly>
        <AppSummaryCard
          v-for="(summary, index) in summarys"
          :key="index"
          class="flex flex-col justify-between h-full"
        >
          <div class="flex flex-col gap-3 p-4 w-full h-full">
            <!-- Title + Icon Row -->
            <div class="flex justify-between items-center w-full">
              <h2 class="text-lg font-semibold text-gray-800">
                {{ summary.title }}
              </h2>
              <Icon :name="summary.icon" class="w-6 h-6 text-blue-500" />
            </div>

            <!-- Description -->
            <p class="text-gray-600 text-sm flex-grow">
              {{ summary.description }}
            </p>

            <!-- Button -->
            <div
              class="bg-blue-500 text-white px-4 py-2 rounded-lg font-medium shadow-sm hover:bg-blue-600 active:scale-95 hover:-translate-y-1 transition-all duration-100 text-center"
            >
              {{ summary.buttonText }}
            </div>
          </div>
        </AppSummaryCard>
        <template #fallback>
          <!-- Summary cards skeleton -->
          <div v-for="n in 3" :key="n" class="bg-gray-200 p-6 rounded-lg animate-pulse h-48">
            <div class="flex justify-between items-center mb-4">
              <div class="h-6 bg-gray-300 rounded w-2/3"></div>
              <div class="w-6 h-6 bg-gray-300 rounded"></div>
            </div>
            <div class="h-4 bg-gray-300 rounded mb-4"></div>
            <div class="h-4 bg-gray-300 rounded mb-6 w-3/4"></div>
            <div class="h-10 bg-gray-300 rounded"></div>
          </div>
        </template>
      </ClientOnly>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  title: 'Dashboard',
  middleware: 'auth'
})
const summarys = [
  {
    icon: "majesticons:message-line",
    title: "Chat Summary",
    description: "recent customer interactions and support tickets",
    buttonText: "View Details",
  },
  {
    icon: "majesticons:shopping-cart-line",
    title: "Order Summary",
    description: "Latest orders and fulfillment status updates",
    buttonText: "View Orders",
  },
  {
    icon: "majesticons:box-line",
    title: "Inventory Summary",
    description: "Stock levels and product performance metrics",
    buttonText: "Manage Inventory",
  },
];
const actions = [
  {
    icon: "ep:plus",
    iconBg: "bg-blue-100",
    title: "Create Post",
    description: "Share updates about your product and engage with customers",
    buttonText: "Get Started",
  },
  {
    icon: "majesticons:phone",
    iconBg: "bg-blue-100",
    title: "Contact Supplier",
    description: "Reach out to Suppliers for inventory management",
    buttonText: "Get Started",
  },
  {
    icon: "material-symbols-light:book-ribbon",
    iconBg: "bg-blue-100",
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
    icon: "line-md:account",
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
