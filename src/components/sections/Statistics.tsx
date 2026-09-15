"use client";

import React from "react";
import { StatCard } from "@/components/ui/StatCard";
import { TrendingUp, Users, Wallet, Activity, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export function Statistics({ stats }: { stats: any }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
  };

  return (
    <section className="py-20 px-4 bg-background/50">
      <div className="container mx-auto">
        <motion.div 
          className="grid gap-6 md:grid-cols-3 lg:grid-cols-5"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <motion.div variants={itemVariants}>
            <StatCard
              title="Total Members"
              value={Number(stats?.totalMembers || 0)}
              icon={<Users className="w-5 h-5 text-primary" />}
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard
              title="Total Contributions"
              value={Number(stats?.totalContributions || 0)}
              isCurrency={true}
              icon={<Wallet className="w-5 h-5 text-accent" />}
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard
              title="Total Handovers"
              value={Number(stats?.totalHandovers || 0)}
              isCurrency={true}
              icon={<TrendingUp className="w-5 h-5 text-destructive" />}
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard
              title="Available Balance"
              value={Number(stats?.availableCashBalance || 0)}
              isCurrency={true}
              icon={<Activity className="w-5 h-5 text-emerald-400" />}
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard
              title="Pending Contributions"
              value={Number(stats?.totalPendingAmount || 0)}
              isCurrency={true}
              icon={<AlertCircle className="w-5 h-5 text-orange-400" />}
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
