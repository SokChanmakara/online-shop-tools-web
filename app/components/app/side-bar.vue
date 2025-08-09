<template>
  <aside>
    <div class="flex justify-center pt-4 w-[390px] h-screen bg-secondary">
      <!-- TOP HEADER LOGO -->
      <div class="profile flex flex-col items-stretch w-full">
        <div class="self-center">
          <img
            src="https://i.pinimg.com/736x/6f/32/17/6f3217d9e1c4cfc489ae389f513fdebf.jpg"
            alt="profile"
            class="w-28 h-28 rounded-md"
          />
        </div>
        <div class="mb-8 mt-3 self-center">
          <h3 class="text-light">WELCOME BACK, CEO</h3>
        </div>
        <!--SIDEBAR OPTIONS -->
        <div class="sidebar-menu">

          <div class="opt-1 flex items-center gap-2 p-3 m-5 rounded-lg leading-none bg-primary">
            <Icon
              name="majesticons:dashboard-line"
              class="text-light w-4 h-4"
            />
            <span class="text-light text-sm font-medium"> DASHBOARD </span>
          </div>
          
          <div class="opt-1 flex items-center gap-2 p-3 m-5 rounded-lg leading-none bg-primary">
            <Icon
              name="majesticons:video-plus"
              class="text-light w-4 h-4"
            />
            <span class="text-light text-sm font-medium"> CREATE POST </span>
          </div>
          
          <div class="opt-1 flex items-center gap-2 p-3 m-5 rounded-lg leading-none bg-primary">
            <Icon
              name="majesticons:analytics"
              class="text-light w-4 h-4"
            />
            <span class="text-light text-sm font-medium"> CHAT SUMMARY </span>
          </div>
          
          <div class="opt-1 flex items-center gap-2 p-3 m-5 rounded-lg leading-none bg-primary">
            <Icon
              name="material-symbols-light:delivery-truck-speed-rounded"
              class="text-light w-4 h-4"
            />
            <span class="text-light text-sm font-medium"> DELIVERY </span>
          </div> 
          
          <div class="opt-1 flex items-center gap-2 p-3 m-5 rounded-lg leading-none bg-primary">
            <Icon
              name="material-symbols-light:calculate"
              class="text-light w-4 h-4"
            />
            <span class="text-light text-sm font-medium"> ACCOUNTING </span>
          </div> 
          
          <div class="opt-1 flex items-center gap-2 p-3 m-5 rounded-lg leading-none bg-primary">
            <Icon
              name="majesticons:phone-retro"
              class="text-light w-4 h-4"
            />
            <span class="text-light text-sm font-medium"> CONTACT SUPPLIER </span>
          </div>
         
        </div>
      </div>
    </div>
  </aside>
</template>
