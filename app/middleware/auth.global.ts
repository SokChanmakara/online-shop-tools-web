import { useAuth } from "@/composables/useAuth";
// middleware/auth.ts
export default defineNuxtRouteMiddleware(async (to) => {
  // Skip middleware on server-side to prevent hydration issues
  if (import.meta.server || typeof window === "undefined") return;

  // Wait for DOM to be ready

  console.log("Auth middleware triggered for route:", to.path);

  try {
    const { isLoggedIn, initializeAuth, user } = useAuth();

    // Check if login page access is allowed via header click
    if (to.path === "/login" && !isLoggedIn.value) {
      try {
        const allowLogin = sessionStorage.getItem('allow_login');
        const loginTimestamp = allowLogin ? parseInt(allowLogin) : 0;
        const now = Date.now();
        const fiveMinutes = 5 * 60 * 1000; // 5 minutes in milliseconds
        
        // If no valid session flag or it's too old, redirect to landing page
        if (!allowLogin || (now - loginTimestamp) > fiveMinutes) {
          console.log("Direct access to login page blocked, redirecting to landing page");
          return navigateTo("/landing/HomePage");
        }
        
        // Clear the flag after successful validation (but keep it for the login process)
        // Don't clear immediately, let the login page handle it
      } catch (e) {
        // If sessionStorage fails, redirect to landing page
        console.log("SessionStorage error, redirecting to landing page");
        return navigateTo("/landing/HomePage");
      }
    }

    // If no user data and not on login page or landing pages, redirect to landing page first
    if (!isLoggedIn.value && to.path !== "/login" && to.path !== "/landing/HomePage" && !to.path.startsWith("/landing")) {
      console.log("No user data found, redirecting to landing page");
      return navigateTo("/landing/HomePage");
    }

    // Only try to initialize auth if we don't have user data yet
    if (!isLoggedIn.value) {
      try {
        await initializeAuth();
      } catch (error) {
        console.error("Auth initialization failed:", error);
        // If we're not on login page or landing pages, redirect to landing page
        if (to.path !== "/login" && to.path !== "/landing/HomePage" && !to.path.startsWith("/landing")) {
          return navigateTo("/landing/HomePage");
        }
        // If already on login page, let it proceed
      }
    }

    // Check if user is authenticated after initialization
    const isAuthenticated = isLoggedIn.value;
    console.log(" User authentication status:", isAuthenticated);

    // Debug: Log detailed user information
    if (isAuthenticated && user.value) {
      console.log("  - Full User Object:", JSON.stringify(user.value, null, 2));
    } else if (isAuthenticated) {
      console.log("User is authenticated but no user data available");
    } else {
      console.log(" User is not authenticated");
    }

    // If user is authenticated and on login page, redirect to dashboard
    if (isAuthenticated && to.path === "/login") {
      console.log("User authenticated on login page, redirecting to dashboard");
      return navigateTo("/dashboard");
    }

    // If user is not authenticated and trying to access protected route (including root/dashboard)
    if (!isAuthenticated && to.path !== "/login" && to.path !== "/landing/HomePage" && !to.path.startsWith("/landing")) {
      console.log("Access denied: User not authenticated, redirecting to landing page");
      return navigateTo("/landing/HomePage");
    }

    console.log(" Access granted to route:", to.path);
  } catch (error) {
    console.error("Auth middleware error:", error);
    // On error, redirect to landing page for safety
    if (to.path !== "/login" && to.path !== "/landing/HomePage" && !to.path.startsWith("/landing")) {
      return navigateTo("/landing/HomePage");
    }
  }
});
