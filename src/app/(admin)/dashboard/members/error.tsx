"use client";

import { useEffect } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { AlertCircle } from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";

export default function MembersError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Members Module Error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-4">
      <GlassCard className="max-w-md w-full p-8 text-center flex flex-col items-center gap-4 border-destructive/30">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
          <AlertCircle className="w-8 h-8 text-destructive" />
        </div>
        <h2 className="text-2xl font-bold">No Members Found</h2>
        <p className="text-muted-foreground text-sm">
          There was an issue loading the members data, or the database tables have not been fully initialized yet.
        </p>
        <div className="mt-4 w-full flex flex-col gap-2">
          <AnimatedButton onClick={() => reset()} className="w-full">
            Try Again
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );
}
