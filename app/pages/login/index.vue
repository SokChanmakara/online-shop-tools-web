<template>
  <div>
    <p>Facebook Login Demo</p>
    <LoginButton/>
    
    <!-- Temporary backend connection test -->
    <div class="mt-8">
      <BackendTest />
    </div>
  </div>
</template>
<script setup>
definePageMeta({
  layout: false
})
</script>
<!-- <script setup>
import { ref } from "vue";
import { useAuth } from "../composables/useAuth";

const { user, isLoggedIn, loginWithFacebook, logout } = useAuth();

const email = ref("");
const password = ref("");
const errorMessage = ref("");

onMounted(() => {
  const { initializeAuth } = useAuth();
  initializeAuth();
});

const handleLoginSuccess = (facebookUser, token) => {
  loginWithFacebook(facebookUser, token);
  errorMessage.value = "";
};

const handleLoginError = (error) => {
  errorMessage.value = error;
};

const handleEmailLogin = () => {
  errorMessage.value = "Email/password login not implemented yet";
};

const handleLogout = () => {
  logout();
  errorMessage.value = "";
};

const navigateToDashboard = () => {
  navigateTo("/dashboard");
};

useHead({
  title: 'Shoppio',
  meta: [
    { name: 'description', content: 'Online Shop Tool for sellers' }
  ]
})
</script>
<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8"
  >
    <div class="max-w-md w-full space-y-8">
      <div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Sign in to your account
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Welcome back! Please sign in to continue.
        </p>
      </div>

      <div class="mt-8 space-y-6" v-if="!isLoggedIn">
        <div class="space-y-4">
       <AuthFacebookLogin
            @login-success="handleLoginSuccess"
            @login-error="handleLoginError"
            button-text="Continue with Facebook"
            class="flex justify-center"
          />
      <LoginButton/>

          <div class="relative">
            <div class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-gray-300" />
            </div>
            <div class="relative flex justify-center text-sm">
              <span class="px-2 bg-gray-50 text-gray-500"
                >Or continue with</span
              >
            </div>
          </div>

          <form class="space-y-4" @submit.prevent="handleEmailLogin">
            <div>
              <label for="email" class="sr-only">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autocomplete="email"
                required
                class="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Email address"
                v-model="email"
              />
            </div>
            <div>
              <label for="password" class="sr-only">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autocomplete="current-password"
                required
                class="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Password"
                v-model="password"
              />
            </div>

            <button
              type="submit"
              class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Sign in
            </button>
          </form>
        </div>
      </div>

      <div v-else class="text-center space-y-4">
        <div class="flex items-center justify-center space-x-4">
          <img
            v-if="user?.picture"
            :src="user.picture"
            :alt="user.name"
            class="w-16 h-16 rounded-full"
          />
          <div class="text-left">
            <h3 class="text-lg font-medium text-gray-900">Welcome back!</h3>
            <p class="text-sm text-gray-600">{{ user?.name }}</p>
            <p class="text-xs text-gray-500">{{ user?.email }}</p>
          </div>
        </div>

        <div class="space-y-2">
          <button
            @click="navigateToDashboard"
            class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Go to Dashboard
          </button>

          <button
            @click="handleLogout"
            class="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Sign out
          </button>
        </div>
      </div>

      <div
        v-if="errorMessage"
        class="bg-red-50 border border-red-200 rounded-md p-4"
      >
        <div class="flex">
          <Icon name="mdi:alert-circle" class="w-5 h-5 text-red-400" />
          <div class="ml-3">
            <p class="text-sm text-red-800">{{ errorMessage }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template> -->
<!-- <template>
  <div class="p-8 max-w-md mx-auto">
    <h1 class="text-2xl font-bold mb-6 text-center">Facebook Login</h1>
    
    <div v-if="statusMessage" class="mb-4 p-4 bg-blue-50 border border-blue-200 rounded">
      {{ statusMessage }}
    </div>
    
    <div v-if="error" class="mb-4 p-4 bg-red-50 border border-red-200 rounded text-red-700">
      {{ error }}
    </div>
    
    <div class="text-center mb-6">
      <div 
        class="fb-login-button" 
        data-width="" 
        data-size="large" 
        data-button-type="continue_with" 
        data-layout="default" 
        data-auto-logout-link="true" 
        data-use-continue-as="false"
        data-scope="public_profile,email"
        data-onlogin="checkLoginState"
      ></div>
    </div>
    
    
    <div v-if="user" class="space-y-4">
      <div class="bg-green-50 border border-green-200 p-4 rounded">
        <h3 class="font-semibold text-green-800 mb-2">Welcome!</h3>
        <div class="flex items-center space-x-3">
          <img v-if="user.picture" :src="user.picture" :alt="user.name" class="w-12 h-12 rounded-full">
          <div>
            <p class="font-medium">{{ user.name }}</p>
            <p class="text-sm text-gray-600">{{ user.email }}</p>
          </div>
        </div>
      </div>
      
      <button
        @click="logout"
        class="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
      >
        Logout
      </button>
    </div>
    
    <div class="mt-8 p-4 bg-gray-50 rounded text-sm">
      <h4 class="font-semibold mb-2">Debug Info:</h4>
      <p>SDK Status: {{ sdkReady ? '✅ Ready' : '⏳ Loading...' }}</p>
      <p>Login Status: {{ loginStatus || 'Checking...' }}</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'

const user = ref(null)
const statusMessage = ref('Initializing Facebook SDK...')
const error = ref('')
const sdkReady = ref(false)
const loginStatus = ref('')

const initializeFB = () => {
  if (typeof window !== 'undefined' && window.FB) {
    window.FB.init({
      appId: import.meta.env.FACEBOOK_APP_ID,
      cookie: true,
      xfbml: true,
      version: 'v23.0'
    })
    
    sdkReady.value = true
    statusMessage.value = 'Facebook SDK initialized. You can now login.'
    
    window.FB.getLoginStatus(function(response) {
      statusChangeCallback(response)
    })
  } else {
    setTimeout(initializeFB, 1000)
  }
}

const statusChangeCallback = (response) => {
  console.log('statusChangeCallback', response)
  loginStatus.value = response.status
  
  if (response.status === 'connected') {
    statusMessage.value = 'Connected to Facebook'
    fetchUserInfo(response.authResponse.accessToken)
  } else if (response.status === 'not_authorized') {
    statusMessage.value = 'Please authorize this app'
    user.value = null
  } else {
    statusMessage.value = 'Please log in to Facebook'
    user.value = null
  }
}

const fetchUserInfo = (accessToken) => {
  if (typeof window !== 'undefined' && window.FB) {
    window.FB.api('/me', { fields: 'name,email,picture' }, function(response) {
      if (response && !response.error) {
        user.value = {
          name: response.name,
          email: response.email,
          picture: response.picture?.data?.url,
          id: response.id
        }
        statusMessage.value = `Welcome, ${response.name}!`
        error.value = ''
      } else {
        error.value = 'Failed to fetch user information'
      }
    })
  }
}

if (typeof window !== 'undefined') {
  window.checkLoginState = function() {
    if (window.FB) {
      window.FB.getLoginStatus(function(response) {
        statusChangeCallback(response)
      })
    }
  }
}

const logout = () => {
  if (typeof window !== 'undefined' && window.FB) {
    window.FB.logout(function(response) {
      console.log('User logged out', response)
      user.value = null
      statusMessage.value = 'Logged out successfully'
      loginStatus.value = 'unknown'
    })
  }
}

onMounted(() => {
  const checkSDK = () => {
    if (typeof window !== 'undefined' && window.fbAsyncInit) {
      initializeFB()
    } else {
      setTimeout(checkSDK, 500)
    }
  }
  checkSDK()
})
</script> -->
