<template>
  <div class="flex flex-col items-center justify-start min-h-screen w-full p-4">
    <div class="mb-10">
      <h1 class="text-primary">DASHBOARD</h1>
    </div>
    <div class="grid grid-cols-3 gap-4 max-w-4xl w-full">
      <AppStatCard>
        <div class="flex flex-col space-y-2">
          <p class="text-dark text-sm font-medium mb-4">TOTAL REVENUE</p>
          <div class="flex space-x-3">
            <Icon
              name="mdi:currency-usd"
              class="text-green-600 text-2xl flex-shrink-0"
            />
            <span class="text-dark text-2xl font-bold leading-none"
              >12,000</span
            >
          </div>
          <p class="text-green-600 text-sm">+ 12% from last month</p>
        </div>
      </AppStatCard>

      <AppStatCard>
        <div class="flex flex-col space-y-2">
          <p class="text-dark text-sm font-medium">CUSTOMERS</p>
          <div class="flex space-x-3">
            <Icon
              name="majesticons:user"
              class="text-blue-600 text-2xl flex-shrink-0"
            />
            <span class="text-dark text-2xl font-bold leading-none">2,350</span>
          </div>
          <p class="text-green-600 text-sm">+ 5% from last month</p>
        </div>
      </AppStatCard>

      <AppStatCard>
        <div class="flex flex-col space-y-2">
          <p class="text-dark text-sm font-medium">ACTIVE ORDERS</p>
          <div class="flex space-x-3">
            <Icon
              name="mdi:shopping"
              class="text-orange-600 text-2xl flex-shrink-0"
            />
            <span class="text-dark text-2xl font-bold leading-none">1,234</span>
          </div>
          <p class="text-red-500 text-sm">- 2% from last month</p>
        </div>
      </AppStatCard>
    </div>
  </div>
</template>
