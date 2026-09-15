import React from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { AlertCircle } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <GlassCard className="p-8 sm:p-12 flex flex-col items-center justify-center max-w-md text-center border-destructive/20 shadow-[0_0_50px_rgba(239,68,68,0.15)]">
        <div className="w-20 h-20 rounded-full bg-destructive/10 border border-destructive/30 flex items-center justify-center mb-6">
          <AlertCircle className="w-10 h-10 text-destructive" />
        </div>
        <h2 className="text-2xl font-bold mb-3">No Data Available / Not Found</h2>
        <p className="text-muted-foreground mb-8">
          The page or section you are looking for is currently being updated or does not exist.
        </p>
        <Link 
          href="/"
          className="min-h-[44px] px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors inline-flex items-center justify-center"
        >
          Return Home
        </Link>
      </GlassCard>
    </div>
  );
}
