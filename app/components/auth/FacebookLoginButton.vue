<template>
  <div class="facebook-login-button-wrapper">
    <h3 class="text-lg font-semibold mb-2">
      Method 3: Official Facebook Login Button
    </h3>
    <p class="text-sm text-gray-600 mb-4">
      This uses Facebook's official login button component with automatic
      handling
    </p>

    <!-- Official Facebook Login Button -->
    <div
      class="fb-login-button"
      :data-width="width"
      :data-size="size"
      :data-button-type="buttonType"
      :data-layout="layout"
      :data-auto-logout-link="autoLogoutLink"
      :data-use-continue-as="useContinueAs"
      :data-scope="scope"
      :data-onlogin="onLoginHandler"
    ></div>

    <!-- Status -->
    <div v-if="status" class="mt-4 p-2 bg-gray-100 rounded text-sm">
      Status: {{ status }}
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";

const props = defineProps({
  width: {
    type: String,
    default: "200",
  },
  size: {
    type: String,
    default: "large",
  },
  buttonType: {
    type: String,
    default: "continue_with",
  },
  layout: {
    type: String,
    default: "default",
  },
  autoLogoutLink: {
    type: String,
    default: "false",
  },
  useContinueAs: {
    type: String,
    default: "false",
  },
  scope: {
    type: String,
    default: "public_profile,email",
  },
});

const emit = defineEmits(["loginSuccess", "loginError"]);

const status = ref("");
const onLoginHandler = ref("checkLoginState");

// Status change callback following official documentation
const statusChangeCallback = (response) => {
  console.log("Official Login Button - statusChangeCallback");
  console.log(response);

  if (response.status === "connected") {
    // Logged into your webpage and Facebook
    status.value = "Connected and authorized";
    testAPI(response.authResponse.accessToken);
  } else {
    // Not logged into your webpage or we are unable to tell
    status.value = "Not connected or authorized";
  }
};

// Testing Graph API after login
const testAPI = (accessToken) => {
  console.log("Welcome! Fetching your information...");
  if (typeof window !== "undefined" && window.FB) {
    window.FB.api("/me", { fields: "name,email,picture" }, function (response) {
      console.log("Successful login for: " + response.name);
      status.value = `Welcome, ${response.name}!`;
      emit("loginSuccess", response, accessToken);
    });
  }
};

// Make checkLoginState available globally for the data-onlogin attribute
onMounted(() => {
  // Wait for Facebook SDK to be ready
  const waitForFB = () => {
    if (typeof window !== "undefined" && window.FB) {
      console.log("Facebook SDK ready for Login Button");

      // Make function globally available for the login button
      window.checkLoginState = function () {
        console.log("Login button clicked, checking login state...");
        window.FB.getLoginStatus(function (response) {
          statusChangeCallback(response);
        });
      };

      // Parse the login button
      if (window.FB.XFBML) {
        window.FB.XFBML.parse();
      }
    } else {
      setTimeout(waitForFB, 500);
    }
  };

  setTimeout(waitForFB, 1000);
});
</script>
