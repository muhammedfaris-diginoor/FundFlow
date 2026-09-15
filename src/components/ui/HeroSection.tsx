"use client";

import React from "react";
import { motion } from "framer-motion";
import { AnimatedButton } from "./AnimatedButton";
import { ArrowRight } from "lucide-react";

interface HeroSectionProps {
  title: React.ReactNode;
  description: React.ReactNode;
  primaryAction?: { label: string; onClick?: () => void };
  secondaryAction?: { label: string; onClick?: () => void };
  children?: React.ReactNode;
}

export function HeroSection({ title, description, primaryAction, secondaryAction, children }: HeroSectionProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
  };

  return (
    <div className="relative pt-32 pb-20 md:pt-40 md:pb-28 px-4 overflow-hidden flex flex-col items-center justify-center min-h-[80vh] text-center">
      <motion.div 
        className="relative z-10 max-w-4xl mx-auto space-y-8 flex flex-col items-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="inline-block mb-4 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium backdrop-blur-md">
          FundFlow Platform
        </motion.div>
        
        <motion.h1 
          variants={itemVariants}
          className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight"
        >
          {title}
        </motion.h1>
        
        <motion.div 
          variants={itemVariants}
          className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto"
        >
          {description}
        </motion.div>
        
        <motion.div 
          variants={itemVariants}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8 w-full sm:w-auto"
        >
          {primaryAction && (
            <AnimatedButton variant="primary" onClick={primaryAction.onClick} className="w-full sm:w-auto px-8 py-4 text-lg">
              {primaryAction.label}
              <ArrowRight className="w-5 h-5 ml-2" />
            </AnimatedButton>
          )}
          {secondaryAction && (
            <AnimatedButton variant="outline" onClick={secondaryAction.onClick} className="w-full sm:w-auto px-8 py-4 text-lg">
              {secondaryAction.label}
            </AnimatedButton>
          )}
        </motion.div>
      </motion.div>

      {/* Hero Glow Effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[100px] pointer-events-none -z-10" />
    </div>
  );
}
