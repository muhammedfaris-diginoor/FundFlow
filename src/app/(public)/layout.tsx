import React from "react";
import { PublicNavbar } from "@/components/layout/public/PublicNavbar";
import { PublicFooter } from "@/components/layout/public/PublicFooter";
import { GradientBackground } from "@/components/ui/GradientBackground";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden max-w-[100vw]">
      <GradientBackground />
      
      <PublicNavbar />
      <main className="flex-1">
        {children}
      </main>
      <PublicFooter />
    </div>
  );
}
