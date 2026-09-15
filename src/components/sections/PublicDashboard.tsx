"use client";

import React from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { formatCurrency, formatDate } from "@/lib/utils";
import { CheckCircle2, AlertCircle, Clock, Activity, ArrowRight, UserPlus } from "lucide-react";
import { motion } from "framer-motion";

export function PublicDashboard({ stats }: { stats: any }) {
  const { 
    collectionProgress, 
    handoverProgress, 
    completedContributors, 
    membersReceivedHandover,
    totalMembers,
    recentActivity 
  } = stats;

  const collectionPercent = totalMembers > 0 ? Math.round((completedContributors / totalMembers) * 100) : 0;
  const handoverPercent = totalMembers > 0 ? Math.round((membersReceivedHandover / totalMembers) * 100) : 0;

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-5xl space-y-12">
        <SectionTitle 
          title="System Progress & Activity" 
          subtitle="Real-time anonymized transparency into our fund operations."
        />

        <div className="grid lg:grid-cols-2 gap-8">
          
          {/* Progress Section */}
          <div className="space-y-8">
            <GlassCard className="p-6">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                Collection Progress
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between text-sm font-medium">
                  <span>Members Contributed</span>
                  <span className="text-primary">{completedContributors} / {totalMembers} Members</span>
                </div>
                <div className="h-4 w-full bg-background/50 rounded-full overflow-hidden border border-border/50 relative">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: `${collectionPercent}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1 }}
                    className="h-full bg-primary"
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow-md">
                    {collectionPercent}%
                  </span>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-accent" />
                Handover Progress
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between text-sm font-medium">
                  <span>Funds Distributed</span>
                  <span className="text-accent">{membersReceivedHandover} / {totalMembers} Members</span>
                </div>
                <div className="h-4 w-full bg-background/50 rounded-full overflow-hidden border border-border/50 relative">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: `${handoverPercent}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1 }}
                    className="h-full bg-accent"
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow-md">
                    {handoverPercent}%
                  </span>
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Recent Activity (Anonymous) */}
          <div className="space-y-8">
            <GlassCard className="p-6 h-full flex flex-col">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-400" />
                Live System Activity
              </h3>
              {recentActivity.length > 0 ? (
                <div className="space-y-4 flex-1">
                  {recentActivity.map((activity: any) => (
                    <div key={activity.id + activity.type} className="flex items-center justify-between p-4 rounded-xl bg-secondary/10 border border-border/30">
                      <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-lg ${
                          activity.type === 'CONTRIBUTION' ? 'bg-primary/10 text-primary' : 
                          activity.type === 'MEMBER' ? 'bg-blue-500/10 text-blue-400' :
                          'bg-accent/10 text-accent'
                        }`}>
                          {activity.type === 'CONTRIBUTION' && <ArrowRight className="w-5 h-5" />}
                          {activity.type === 'HANDOVER' && <CheckCircle2 className="w-5 h-5" />}
                          {activity.type === 'MEMBER' && <UserPlus className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="font-medium text-sm">
                            {activity.type === 'CONTRIBUTION' && 'Contribution Added'}
                            {activity.type === 'HANDOVER' && 'Fund Handover Processed'}
                            {activity.type === 'MEMBER' && 'New Member Joined'}
                          </p>
                          <p className="text-xs text-muted-foreground">{formatDate(activity.date)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold text-sm ${
                          activity.type === 'CONTRIBUTION' ? 'text-primary' : 
                          activity.type === 'MEMBER' ? 'text-blue-400' :
                          'text-accent'
                        }`}>
                          {activity.type === 'CONTRIBUTION' && `+ ${formatCurrency(Number(activity.amount || 0))}`}
                          {activity.type === 'HANDOVER' && `- ${formatCurrency(Number(activity.amount || 0))}`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground flex-1 flex items-center justify-center">No data available yet</div>
              )}
            </GlassCard>
          </div>

        </div>
      </div>
    </section>
  );
}
