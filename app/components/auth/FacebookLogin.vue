<template>
  <div class="facebook-login">
    <button
      @click="loginWithFacebook"
      :disabled="isLoading"
      class="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg flex items-center space-x-2 transition-colors duration-200 disabled:opacity-50"
    >
      <Icon name="mdi:facebook" class="w-5 h-5" />
      <span v-if="!isLoading">{{ buttonText }}</span>
      <span v-else>Loading...</span>
    </button>
  </div>
</template>

<script setup>
// @ts-nocheck
import { ref } from 'vue'

const props = defineProps({
  buttonText: {
    type: String,
    default: 'Login with Facebook'
  }
})

const emit = defineEmits(['loginSuccess', 'loginError'])

const isLoading = ref(false)

// Status change callback - following official Facebook documentation
const statusChangeCallback = (response) => {
  console.log('statusChangeCallback');
  console.log(response);                   // The current login status of the person
  
  if (response.status === 'connected') {   // Logged into your webpage and Facebook
    console.log('User is connected to Facebook and authorized the app');
    testAPI(response.authResponse.accessToken);  
  } else {                                 // Not logged into your webpage or we are unable to tell
    console.log('User is not logged into this webpage or we are unable to tell');
    isLoading.value = false;
    emit('loginError', 'Please log into this webpage');
  }
}

// Testing Graph API after login - following official documentation
const testAPI = (accessToken) => {
  console.log('Welcome! Fetching your information...');
  FB.api('/me', { fields: 'name,email,picture' }, function(response) {
    console.log('Successful login for: ' + response.name);
    isLoading.value = false;
    emit('loginSuccess', response, accessToken);
  });
}

// Called when a person is finished with the Login Button - official documentation
const checkLoginState = () => {
  FB.getLoginStatus(function(response) {   // See the onlogin handler
    statusChangeCallback(response);
  });
}

// Login function following official Facebook documentation
const loginWithFacebook = () => {
  if (typeof window === 'undefined' || !window.FB) {
    emit('loginError', 'Facebook SDK not loaded')
    return
  }

  isLoading.value = true
  
  // Facebook login with permissions - following official docs
  FB.login(function(response) {
    if (response.status === 'connected') {
      // Logged into your webpage and Facebook
      statusChangeCallback(response);
    } else {
      // The person is not logged into your webpage or we are unable to tell
      isLoading.value = false;
      emit('loginError', 'Login cancelled or authorization failed');
    }
  }, { scope: 'public_profile,email' });   // Ask for public_profile and email permissions
}

// Check login status on component mount - following official documentation
onMounted(() => {
  // Wait for Facebook SDK to be ready
  const waitForFB = () => {
    if (typeof window !== 'undefined' && window.FB) {
      console.log('Facebook SDK is ready, checking login status...');
      // Called after the JS SDK has been initialized - per official docs
      FB.getLoginStatus(function(response) {
        statusChangeCallback(response);        // Returns the login status
      });
    } else {
      console.log('Facebook SDK not ready yet, retrying...');
      setTimeout(waitForFB, 500);
    }
  };
  
  setTimeout(waitForFB, 1000);
})
</script>
