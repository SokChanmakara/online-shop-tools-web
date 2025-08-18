<template>
  <!-- Desktop Sidebar -->
  <div class="hidden lg:flex flex-col w-64 justify-start bg-secondary">
    <div class="flex justify-around p-5 mb-10">
      <div>
        <img
          src="https://i.pinimg.com/736x/6f/32/17/6f3217d9e1c4cfc489ae389f513fdebf.jpg"
          alt="profile"
          class="w-10 h-10 rounded-md"
        />
      </div>
      <div class="text-light self-center font-Poppins">Shoppio</div>
    </div>

    <!--SIDEBAR OPTIONS -->
    <div class="sidebar-menu">
      <NuxtLink to="/">
      <div
        class="opt-1 flex items-center gap-2 p-3 m-5 rounded-lg leading-none bg-primary hover:bg-blue-300 active:scale-95 hover:translate-x-1 transition-all duration-200 cursor-pointer"
      >
        <Icon name="majesticons:dashboard-line" class="text-light w-4 h-4" />
        <span class="text-light text-sm font-medium font-OpenSans"> DASHBOARD </span>
      </div>
    </NuxtLink>

      <NuxtLink to="/create_post">
      <div
        class="opt-1 flex items-center gap-2 p-3 m-5 rounded-lg leading-none bg-primary hover:bg-blue-300 active:scale-95 hover:translate-x-1 transition-all duration-200 cursor-pointer"
      >
        <Icon name="majesticons:video-plus" class="text-light w-4 h-4" />
        <span class="text-light text-sm font-medium font-OpenSans"> CREATE POST </span>
      </div>
    </NuxtLink>

    <NuxtLink to="/chat_summary">
      <div
        class="opt-1 flex items-center gap-2 p-3 m-5 rounded-lg leading-none bg-primary hover:bg-blue-300 active:scale-95 hover:translate-x-1 transition-all duration-200 cursor-pointer"
      >
        <Icon name="majesticons:analytics" class="text-light w-4 h-4" />
        <span class="text-light text-sm font-medium"> CHAT SUMMARY </span>
      </div>
    </NuxtLink>
    
    <NuxtLink to="/delivery_page">
      <div
        class="opt-1 flex items-center gap-2 p-3 m-5 rounded-lg leading-none bg-primary hover:bg-blue-300 active:scale-95 hover:translate-x-1 transition-all duration-200 cursor-pointer"
      >
        <Icon
          name="material-symbols-light:delivery-truck-speed-rounded"
          class="text-light w-4 h-4"
        />
        <span class="text-light text-sm font-medium"> DELIVERY </span>
      </div>
    </NuxtLink>
    <NuxtLink to="/accounting">
      <div
        class="opt-1 flex items-center gap-2 p-3 m-5 rounded-lg leading-none bg-primary hover:bg-blue-300 active:scale-95 hover:translate-x-1 transition-all duration-200 cursor-pointer"
      >
        <Icon
          name="material-symbols-light:calculate"
          class="text-light w-4 h-4"
        />
        <span class="text-light text-sm font-medium"> ACCOUNTING </span>
      </div>
    </NuxtLink>
    <NuxtLink to="/contact_supplier">
      <div
        class="opt-1 flex items-center gap-2 p-3 m-5 rounded-lg leading-none bg-primary hover:bg-blue-300 active:scale-95 hover:translate-x-1 transition-all duration-200 cursor-pointer"
      >
        <Icon name="majesticons:phone-retro" class="text-light w-4 h-4" />
        <span class="text-light text-sm font-medium"> CONTACT SUPPLIER </span>
      </div>
    </NuxtLink>
    </div>
  </div>

  <!-- Mobile Bottom Navbar -->
  <div
    class="lg:hidden fixed bottom-0 left-0 right-0 bg-secondary border-t border-gray-700 z-50"
  >
    <div class="flex justify-around items-center py-2">
      <div
        class="flex flex-col items-center gap-1 p-2 rounded-lg bg-primary hover:bg-blue-300 active:scale-95 transition-all duration-200 cursor-pointer"
      >
        <Icon name="majesticons:dashboard-line" class="text-light w-5 h-5" />
        <span class="text-light text-xs font-medium">DASHBOARD</span>
      </div>

      <div
        class="flex flex-col items-center gap-1 p-2 rounded-lg bg-primary hover:bg-blue-300 active:scale-95 transition-all duration-200 cursor-pointer"
      >
        <Icon name="majesticons:analytics" class="text-light w-5 h-5" />
        <span class="text-light text-xs font-medium">SUMMARY</span>
      </div>

      <div
        class="flex flex-col items-center gap-1 p-2 rounded-lg bg-primary hover:bg-blue-300 active:scale-95 transition-all duration-200 cursor-pointer"
      >
        <Icon name="majesticons:video-plus" class="text-light w-5 h-5" />
        <span class="text-light text-xs font-medium">CREATE</span>
      </div>

      <div
        class="flex flex-col items-center gap-1 p-2 rounded-lg bg-primary hover:bg-blue-300 active:scale-95 transition-all duration-200 cursor-pointer"
      >
        <Icon
          name="material-symbols-light:delivery-truck-speed-rounded"
          class="text-light w-5 h-5"
        />
        <span class="text-light text-xs font-medium">DELIVERY</span>
      </div>

      <div
        class="flex flex-col items-center gap-1 p-2 rounded-lg bg-primary hover:bg-blue-300 active:scale-95 transition-all duration-200 cursor-pointer"
      >
        <Icon
          name="material-symbols-light:calculate"
          class="text-light w-5 h-5"
        />
        <span class="text-light text-xs font-medium">ACCOUNT</span>
      </div>
    </div>
  </div>
</template>
