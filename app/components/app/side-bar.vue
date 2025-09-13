<script setup lang="ts">
import { NuxtLink } from "#components";

const route = useRoute();

// Function to check if route is active
const isActive = (path: string) => {
  return route.path === path || route.path.startsWith(path);
};

// Function to get active classes
const getActiveClasses = (path: string) => {
  const baseClasses =
    "opt-1 flex items-center gap-2 p-2 m-5 rounded-lg leading-none transition-all duration-200 cursor-pointer";
  const activeClasses =
    "bg-primary  shadow-lg transform translate-x-1 scale-105";
  const inactiveClasses =
    "hover:bg-blue-300 active:scale-95 hover:translate-x-1";

  return isActive(path)
    ? `${baseClasses} ${activeClasses}`
    : `${baseClasses} ${inactiveClasses}`;
};

// Function to get mobile active classes
const getMobileActiveClasses = (path: string) => {
  const baseClasses =
    "flex flex-col items-center gap-1 p-2 rounded-lg transition-all duration-200 cursor-pointer";
  const activeClasses = "bg-blue-500 shadow-lg scale-105";
  const inactiveClasses = "bg-primary hover:bg-blue-300 active:scale-95";

  return isActive(path)
    ? `${baseClasses} ${activeClasses}`
    : `${baseClasses} ${inactiveClasses}`;
};
</script>

<template>
  <!-- Desktop Sidebar -->
  <div class="hidden lg:flex flex-col w-64 h-screen bg-secondary sticky top-0">
    <div class="flex-shrink-0">
      <NuxtLink to="/">
        <div class="flex justify-around p-5 mb-10">
          <div>
            <!-- <img
            src="https://i.pinimg.com/736x/6f/32/17/6f3217d9e1c4cfc489ae389f513fdebf.jpg"
            alt="profile"
            class="w-10 h-10 rounded-md"
          /> -->
            <Icon name="solar:shop-outline" class="text-light size-12" />
          </div>
          <div class="text-light text-3xl self-center font-Poppins">
            SHOPPIO
          </div>
        </div>
      </NuxtLink>

      <!--SIDEBAR OPTIONS -->
      <div class="sidebar-menu">
        <NuxtLink to="/dashboard/">
          <div :class="getActiveClasses('/dashboard')">
            <Icon
              name="majesticons:dashboard-line"
              class="text-light w-4 h-4"
            />
            <span class="text-light text-sm font-medium font-OpenSans">
              DASHBOARD
            </span>
          </div>
        </NuxtLink>

        <NuxtLink to="/media/create_post">
          <div :class="getActiveClasses('/media')">
            <Icon name="majesticons:video-plus" class="text-light w-4 h-4" />
            <span class="text-light text-sm font-medium font-OpenSans">
              CREATE POST
            </span>
          </div>
        </NuxtLink>

        <NuxtLink to="/contentSummary/chat_summary">
          <div :class="getActiveClasses('/contentSummary')">
            <Icon name="majesticons:analytics" class="text-light w-4 h-4" />
            <span class="text-light text-sm font-medium"> CHAT SUMMARY </span>
          </div>
        </NuxtLink>

        <NuxtLink to="/delivery/delivery_page">
          <div :class="getActiveClasses('/delivery')">
            <Icon
              name="material-symbols-light:delivery-truck-speed-rounded"
              class="text-light w-4 h-4"
            />
            <span class="text-light text-sm font-medium"> DELIVERY </span>
          </div>
        </NuxtLink>
        <NuxtLink to="/accounting/accounting_page">
          <div :class="getActiveClasses('/accounting')">
            <Icon
              name="material-symbols-light:calculate"
              class="text-light w-4 h-4"
            />
            <span class="text-light text-sm font-medium"> ACCOUNTING </span>
          </div>
        </NuxtLink>
        <NuxtLink to="/contactSupplier/contact_supplier">
          <div :class="getActiveClasses('/contactSupplier')">
            <Icon name="majesticons:phone-retro" class="text-light w-4 h-4" />
            <span class="text-light text-sm font-medium">
              CONTACT SUPPLIER
            </span>
          </div>
        </NuxtLink>
      </div>
    </div>

    <!-- Profile Section -->
    <NuxtLink to="/profile/profile_page">
      <div :class="getActiveClasses('/profile')">
        <AppProfile />
      </div>
    </NuxtLink>
  </div>

  <!-- Mobile Bottom Navbar -->
  <div
    class="lg:hidden fixed bottom-0 left-0 right-0 bg-secondary border-t border-gray-700 z-50"
  >
    <div class="flex justify-around items-center py-2">
      <NuxtLink to="/dashboard/">
        <div :class="getMobileActiveClasses('/dashboard')">
          <Icon name="majesticons:dashboard-line" class="text-light w-5 h-5" />
          <span class="text-light text-xs font-medium">DASHBOARD</span>
        </div>
      </NuxtLink>

      <NuxtLink to="/contentSummary/chat_summary">
        <div :class="getMobileActiveClasses('/contentSummary')">
          <Icon name="majesticons:analytics" class="text-light w-5 h-5" />
          <span class="text-light text-xs font-medium">SUMMARY</span>
        </div>
      </NuxtLink>

      <NuxtLink to="/media/create_post">
        <div :class="getMobileActiveClasses('/media')">
          <Icon name="majesticons:video-plus" class="text-light w-5 h-5" />
          <span class="text-light text-xs font-medium">CREATE</span>
        </div>
      </NuxtLink>

      <NuxtLink to="/delivery/delivery_page">
        <div :class="getMobileActiveClasses('/delivery')">
          <Icon
            name="material-symbols-light:delivery-truck-speed-rounded"
            class="text-light w-5 h-5"
          />
          <span class="text-light text-xs font-medium">DELIVERY</span>
        </div>
      </NuxtLink>

      <NuxtLink to="/accounting/accounting_page">
        <div :class="getMobileActiveClasses('/accounting')">
          <Icon
            name="material-symbols-light:calculate"
            class="text-light w-5 h-5"
          />
          <span class="text-light text-xs font-medium">ACCOUNT</span>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
