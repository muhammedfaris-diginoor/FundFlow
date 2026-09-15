"use client";

import React from "react";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { GlassCard } from "@/components/ui/GlassCard";
import { motion } from "framer-motion";
import { UserPlus, ShieldCheck, TrendingUp } from "lucide-react";

export function HowItWorks() {
  const steps = [
    {
      icon: <UserPlus className="w-8 h-8 text-primary" />,
      title: "Join the Fund",
      description: "Quick and secure onboarding process with automated KYC/AML verification.",
    },
    {
      icon: <ShieldCheck className="w-8 h-8 text-accent" />,
      title: "Allocate Capital",
      description: "Deposit funds seamlessly using various supported payment methods.",
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-primary" />,
      title: "Watch it Grow",
      description: "Track your portfolio in real-time with our transparent performance metrics.",
    }
  ];

  return (
    <section className="py-24 px-4 relative">
      {/* Background glow for this section */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -z-10" />

      <div className="container mx-auto">
        <SectionTitle 
          title="How It Works" 
          subtitle="Start your wealth building journey in three simple steps."
          align="center"
        />

        <div className="grid md:grid-cols-3 gap-8 mt-16 relative">
          {/* Connecting line for desktop */}
          <div className="hidden md:block absolute top-1/2 left-[10%] right-[10%] h-[2px] bg-gradient-to-r from-transparent via-border to-transparent -translate-y-1/2 -z-10" />

          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
            >
              <GlassCard className="text-center p-8 h-full flex flex-col items-center">
                <div className="w-16 h-16 rounded-2xl bg-background/50 border border-white/10 flex items-center justify-center mb-6 shadow-inner relative group">
                  <div className="absolute inset-0 bg-primary/20 rounded-2xl blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  {step.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
