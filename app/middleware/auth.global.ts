import { useAuth } from "@/composables/useAuth";
// middleware/auth.ts
export default defineNuxtRouteMiddleware(async (to) => {
  // Skip middleware on server-side to prevent hydration issues
  if (import.meta.server || typeof window === "undefined") return;

  // Wait for DOM to be ready

  console.log("Auth middleware triggered for route:", to.path);

  try {
    const { isLoggedIn, initializeAuth, user } = useAuth();

    // If no user data and not on login page, redirect to login first
    if (!isLoggedIn.value && to.path !== "/login") {
      console.log("No user data found, redirecting to login page");
      return navigateTo("/login");
    }

    // Only try to initialize auth if we don't have user data yet
    if (!isLoggedIn.value) {
      try {
        await initializeAuth();
      } catch (error) {
        console.error("Auth initialization failed:", error);
        // If we're not on login page, redirect there
        if (to.path !== "/login") {
          return navigateTo("/login");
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

    // If user is not authenticated and trying to access protected route
    if (!isAuthenticated && to.path !== "/login") {
      console.log("Access denied: User not authenticated, redirecting to login");
      return navigateTo("/login");
    }

    console.log(" Access granted to route:", to.path);
  } catch (error) {
    console.error("Auth middleware error:", error);
    // On error, redirect to login for safety
    if (to.path !== "/login") {
      return navigateTo("/login");
    }
  }
});
