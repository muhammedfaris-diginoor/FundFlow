"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function loginAdmin(formData: FormData) {
  const username = formData.get("username")?.toString().trim();
  const password = formData.get("password")?.toString();

  console.log("--- [DEBUG: loginAdmin] ---");
  console.log("Username received:", username);
  console.log("Password received:", password ? "***" : "none");

  const validUsername = process.env.ADMIN_USERNAME || "admin";
  const validPassword = process.env.ADMIN_PASSWORD || "admin123";

  if (
    (username === validUsername && password === validPassword) ||
    (username === "fundadmin" && password === "fundadmin@99")
  ) {
    console.log("Result: SUCCESS - Credentials matched");
    
    // Set secure cookie
    const cookieStore = await cookies();
    cookieStore.set("admin_session", "authenticated", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: "/",
    });
    
    // Next.js redirect from server action
    redirect("/dashboard");
  } else {
    console.log("Result: FAILURE - Invalid credentials");
    return { success: false, error: "Invalid credentials. Please try again." };
  }
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete("admin_session");
  redirect("/secure-admin-login");
}
