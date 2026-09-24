import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const adminSession = request.cookies.get("admin_session");
  console.log(`[PROXY] Intercepted path: ${request.nextUrl.pathname}`);
  console.log(`[PROXY] Cookie 'admin_session':`, adminSession ? adminSession.value : "none");

  // Check if trying to access an admin route
  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    // If no valid session, redirect to the secure hidden login
    if (!adminSession || adminSession.value !== "authenticated") {
      console.log(`[PROXY] Access denied. Redirecting to login.`);
      const loginUrl = new URL("/secure-admin-login", request.url);
      return NextResponse.redirect(loginUrl);
    }
    console.log(`[PROXY] Access granted to dashboard.`);
  }

  // Already logged in users going to the login page should be redirected to dashboard
  if (request.nextUrl.pathname === "/secure-admin-login") {
    if (adminSession && adminSession.value === "authenticated") {
      console.log(`[PROXY] Already authenticated. Redirecting to dashboard.`);
      const dashboardUrl = new URL("/dashboard", request.url);
      return NextResponse.redirect(dashboardUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  // Apply middleware to these paths
  matcher: ["/dashboard/:path*", "/secure-admin-login"],
};
