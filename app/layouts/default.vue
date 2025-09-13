<template>
  <div class="flex min-h-screen">
    <!-- Mobile Header -->
    <div
      class="lg:hidden fixed top-0 left-0 right-0 bg-secondary z-40 shadow-md"
    >
      <div class="flex items-center justify-between p-4">
        <div class="flex items-center gap-3">
          <img
            src="https://i.pinimg.com/736x/6f/32/17/6f3217d9e1c4cfc489ae389f513fdebf.jpg"
            alt="profile"
            class="w-8 h-8 rounded-md"
          />
          <div class="text-light font-medium">SUPER TOOL</div>
        </div>
      </div>
    </div>

    <ClientOnly>
      <AppSideBar />
      <template #fallback>
        <!-- Sidebar skeleton for SSR -->
        <div class="w-64 bg-secondary min-h-screen hidden lg:block">
          <div class="p-4">
            <div class="h-8 bg-gray-300 rounded animate-pulse"></div>
          </div>
        </div>
      </template>
    </ClientOnly>
    
    <main class="flex-1 p-6 bg-gray-50 pb-20 lg:pb-6 pt-20 lg:pt-6">
      <slot />
    </main>
  </div>
</template>
