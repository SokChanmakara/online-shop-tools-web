<template>
  <div
    class="w-[400] h-60 bg-white rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-400 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer"
  >
    <div
      class="flex flex-col items-center justify-center h-full px-6 text-center"
    >
      <slot />
    </div>
  </div>
</template>
