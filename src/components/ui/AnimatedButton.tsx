"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface AnimatedButtonProps extends HTMLMotionProps<"button"> {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  className?: string;
}

export function AnimatedButton({ 
  children, 
  variant = "primary", 
  className,
  ...props 
}: AnimatedButtonProps) {
  
  const variants = {
    primary: "bg-primary text-primary-foreground shadow-[0_4px_14px_0_rgba(16,185,129,0.39)] hover:shadow-[0_6px_20px_rgba(16,185,129,0.23)] hover:bg-primary/90 border border-transparent",
    secondary: "bg-white/[0.03] text-foreground hover:bg-white/[0.06] border border-white/5 shadow-[0_4px_14px_0_rgba(0,0,0,0.1)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.2)]",
    outline: "bg-transparent border border-white/10 text-foreground hover:border-white/20 hover:bg-white/[0.02] shadow-sm",
    ghost: "bg-transparent text-foreground hover:bg-white/[0.05]",
  };

  return (
    <motion.button
      className={cn(
        "relative px-6 py-3 min-h-[44px] rounded-xl font-medium overflow-hidden shine-effect flex items-center justify-center gap-2 transition-all duration-300",
        variants[variant],
        className
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      {...props}
    >
      {children}
    </motion.button>
  );
}
