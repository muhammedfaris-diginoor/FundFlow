"use client";

import React from "react";
import { HeroSection } from "@/components/ui/HeroSection";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils";
import { motion } from "framer-motion";

export function Hero({ stats }: { stats: any }) {
  const router = useRouter();

  return (
    <HeroSection
      title={
        <>
          <span className="block text-white font-extrabold pb-2">FundFlow</span>
          <span className="block text-foreground text-4xl sm:text-5xl md:text-6xl mt-2">Smart Money Management System</span>
        </>
      }
      description={
        <div className="space-y-6">
          <p>Track contributions, manage payouts, and monitor finances with complete transparency.</p>
          
          <div className="flex flex-wrap justify-center gap-4 text-sm md:text-base font-medium">
            <div className="px-4 py-2 rounded-full bg-secondary/30 border border-border/50">
              <span className="text-primary font-bold">{Number(stats?.totalMembers || 0)}</span> Members
            </div>
            <div className="px-4 py-2 rounded-full bg-secondary/30 border border-border/50">
              <span className="text-accent font-bold">{formatCurrency(Number(stats?.totalContributions || 0))}</span> Collected
            </div>
            <div className="px-4 py-2 rounded-full bg-secondary/30 border border-border/50">
              <span className="text-destructive font-bold">{formatCurrency(Number(stats?.totalHandovers || 0))}</span> Distributed
            </div>
            <div className="px-4 py-2 rounded-full bg-secondary/30 border border-border/50">
              <span className="text-emerald-400 font-bold">{formatCurrency(Number(stats?.availableCashBalance || 0))}</span> Available
            </div>
          </div>
        </div>
      }
      primaryAction={{ 
        label: "View Member Dashboard", 
        onClick: () => router.push("/members") 
      }}
      secondaryAction={{ 
        label: "Learn More", 
        onClick: () => router.push("/about") 
      }}
    />
  );
}
