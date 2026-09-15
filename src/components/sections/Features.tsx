"use client";

import React from "react";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { GlassCard } from "@/components/ui/GlassCard";
import { motion } from "framer-motion";
import { Lock, PieChart, Zap, Globe, Smartphone, BarChart3 } from "lucide-react";

export function Features() {
  const features = [
    {
      icon: <Lock className="w-6 h-6 text-primary" />,
      title: "Bank-Grade Security",
      description: "Enterprise-level encryption and multi-factor authentication secure your assets at all times."
    },
    {
      icon: <PieChart className="w-6 h-6 text-accent" />,
      title: "Smart Diversification",
      description: "Algorithm-driven portfolio balancing across diverse asset classes for optimal risk-adjusted returns."
    },
    {
      icon: <Zap className="w-6 h-6 text-primary" />,
      title: "Instant Execution",
      description: "Lightning-fast transaction processing ensures you never miss a market opportunity."
    },
    {
      icon: <Globe className="w-6 h-6 text-accent" />,
      title: "Global Markets Access",
      description: "Trade and invest in international markets seamlessly from a single unified platform."
    },
    {
      icon: <Smartphone className="w-6 h-6 text-primary" />,
      title: "Mobile First Experience",
      description: "Manage your portfolio on the go with our fully responsive premium interface."
    },
    {
      icon: <BarChart3 className="w-6 h-6 text-accent" />,
      title: "Advanced Analytics",
      description: "Deep insights into your portfolio performance with customizable real-time reporting."
    }
  ];

  return (
    <section className="py-24 px-4 bg-background/30 border-y border-border/20">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12">
          <SectionTitle 
            title="Premium Features" 
            subtitle="Everything you need to manage wealth effectively in the modern era."
            className="mb-0"
          />
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <GlassCard className="h-full group hover:bg-white/[0.02]">
                <div className="mb-4 p-3 rounded-lg bg-primary/10 inline-block border border-primary/20 group-hover:border-primary/50 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
