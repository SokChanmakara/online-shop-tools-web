<template>
  <div class="p-6">
    <div class="flex items-center bg-white shadow rounded-2xl p-4">
      <!-- Profile Image -->
      <div class="relative">
        <img
          src="@/assets/images/pf.jpg"
          alt="Profile picture"
          class="w-24 h-24 rounded-full object-cover"
        />
        <button
          class="absolute bottom-2 right-0 bg-blue-600 p-1 w-7 h-7 rounded-full text-white shadow hover:bg-blue-700"
        >
          <Icon name="material-symbols:android-camera" class="w-5 h-5" />
        </button>
      </div>

      <!-- User Info -->
      <div class="ml-4">
        <p class="text-lg font-semibold text-gray-800">John Doe</p>
        <p class="text-sm text-gray-500">johndoe@example.com</p>
      </div>

      <!-- Sign Out -->
      <div class="ml-auto flex gap-x-2">
        <ClientOnly>
        <LoginLogoutButton/>
        <template #fallback>
          <div class="h-8 w-20 bg-gray-300 rounded animate-pulse"></div>
        </template>
      </ClientOnly>
        <!-- <button class="text-red-500 font-medium hover:underline">
          Sign Out
        </button> -->
      </div>
    </div>
    <!-- Manage Account -->
    <div class="mt-4">
      <div class="h-auto rounded-2xl p-4">
        <h3 class="font-bold">Manage My Account</h3>
        <div
          class="flex p-2 mt-4 w-60 items-center justify-start border border-slate-400 rounded-lg"
        >
          <Icon name="line-md:facebook" class="w-7 h-7 text-blue-600 mr-2" />
          <p class="font-medium">Facebook Connected</p>
        </div>
        <div
          class="flex p-2 mt-4 w-60 items-center justify-start border border-slate-400 rounded-lg"
        >
          <Icon name="line-md:instagram" class="w-7 h-7 text-red-700 mr-2" />
          <p class="font-medium">Connect to Instagram</p>
        </div>
        <div
          class="flex p-2 mt-4 w-60 items-center justify-start border border-slate-400 rounded-lg"
        >
          <Icon name="line-md:tiktok" class="w-7 h-7 text-black mr-2" />
          <p class="font-medium">Connect to Tiktok</p>
        </div>
        <div
          class="flex p-2 mt-4 w-60 items-center justify-start border border-slate-400 rounded-lg"
        >
          <Icon name="line-md:telegram" class="w-7 h-7 text-blue-500 mr-2" />
          <p class="font-medium">Connect to Telegram</p>
        </div>
      </div>
    </div>
    <!-- Divided Line -->
    <div class="min-h-0 text-black"></div>

    <!-- Setting -->
    <div class="mt-4">
      <div class="h-auto p-4">
        <h3 class="font-bold">Privacy & Policy</h3>
      </div>
    </div>
    <!-- Term and Service -->
    <div class="mt-4">
      <div class="h-auto p-4">
        <h3 class="font-bold">Term & Service</h3>
      </div>
    </div>
  </div>
</template>
