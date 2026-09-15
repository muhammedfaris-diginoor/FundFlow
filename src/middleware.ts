import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // Check if trying to access an admin route
  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    const adminSession = request.cookies.get("admin_session");

    // If no valid session, redirect to the secure hidden login
    if (!adminSession || adminSession.value !== "authenticated") {
      const loginUrl = new URL("/secure-admin-login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Already logged in users going to the login page should be redirected to dashboard
  if (request.nextUrl.pathname === "/secure-admin-login") {
    const adminSession = request.cookies.get("admin_session");
    if (adminSession && adminSession.value === "authenticated") {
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
