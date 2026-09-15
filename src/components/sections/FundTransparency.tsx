"use client";

import React from "react";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { GlassCard } from "@/components/ui/GlassCard";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";

export function FundTransparency() {
  const allocations = [
    { label: "Equities", percentage: 45, color: "bg-primary" },
    { label: "Fixed Income", percentage: 25, color: "bg-accent" },
    { label: "Real Estate", percentage: 15, color: "bg-primary/60" },
    { label: "Cash & Equivalents", percentage: 15, color: "bg-muted-foreground" },
  ];

  return (
    <section className="py-24 px-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute right-0 bottom-0 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[120px] -z-10" />

      <div className="container mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6 }}
          >
            <SectionTitle 
              title="Absolute Transparency" 
              subtitle="We believe in complete visibility. Track every allocation, understand our fees, and monitor real-time performance without hidden agendas."
            />
            
            <ul className="space-y-4 mb-8">
              {[
                "Real-time portfolio tracking",
                "Audited quarterly reports",
                "Zero hidden performance fees",
                "Direct communication with fund managers"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-foreground/80">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <AnimatedButton variant="outline">
              Download Latest Audit Report
            </AnimatedButton>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <GlassCard className="p-8">
              <h3 className="text-xl font-bold mb-6">Current Asset Allocation</h3>
              <div className="space-y-6">
                {allocations.map((item, index) => (
                  <div key={index}>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="font-medium text-muted-foreground">{item.label}</span>
                      <span className="font-bold">{item.percentage}%</span>
                    </div>
                    <div className="h-2 w-full bg-background/50 rounded-full overflow-hidden border border-border/50">
                      <motion.div 
                        initial={{ width: 0 }}
                        whileInView={{ width: `${item.percentage}%` }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ duration: 1, delay: 0.5 + (index * 0.1) }}
                        className={`h-full ${item.color}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8 pt-6 border-t border-border/40 text-sm text-center text-muted-foreground">
                Data accurate as of {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
