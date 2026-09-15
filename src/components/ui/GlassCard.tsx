"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
}

export function GlassCard({ children, className, hoverEffect = true, ...props }: GlassCardProps) {
  return (
    <motion.div
      className={cn(
        "glass-card p-6", // glass-card utility handles rounding, borders, and shadows now
        className
      )}
      // We removed whileHover since the CSS .glass-card:hover now handles transform and shadow for smoother hardware acceleration
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      {...props}
    >
      {/* Dynamic inner glow overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-700 pointer-events-none z-0" />
      
      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
}
