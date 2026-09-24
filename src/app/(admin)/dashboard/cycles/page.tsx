"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useState, useEffect, useTransition } from "react";
import { getCycles, getCycleStats, closeCycle } from "@/app/actions/cycles";
import { getMembersList } from "@/app/actions/members";
import { GlassCard } from "@/components/ui/GlassCard";
import { StatCard } from "@/components/ui/StatCard";
import { formatCurrency } from "@/lib/utils";
import { RefreshCw, CheckCircle2, Clock, AlertTriangle, Activity, Archive, Plus } from "lucide-react";
import { NewCycleModal } from "@/components/admin/NewCycleModal";

export default function CyclesPage() {
        const [isNewCycleModalOpen, setIsNewCycleModalOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

    const queryClient = useQueryClient();
  
  const { data: cycles = [] } = useQuery({
    queryKey: ['cycles'],
    queryFn: () => getCycles(),
    staleTime: 5 * 60 * 1000,
  });

  const activeCycle = cycles.find((c: any) => c.status === "ACTIVE");

  const { data: activeStats = null } = useQuery({
    queryKey: ['cycleStats', activeCycle?.id],
    queryFn: () => activeCycle ? getCycleStats(activeCycle.id) : null,
    enabled: !!activeCycle,
    staleTime: 5 * 60 * 1000,
  });

  const { data: membersRes } = useQuery({
    queryKey: ['members', 'ACTIVE'],
    queryFn: () => getMembersList("", "ACTIVE"),
    staleTime: 5 * 60 * 1000,
  });
  const members = membersRes?.data || [];

  const fetchCycles = () => {
    queryClient.invalidateQueries({ queryKey: ['cycles'] });
    queryClient.invalidateQueries({ queryKey: ['cycleStats'] });
  };


  const handleCloseCycle = async () => {
    if (!activeStats) return;
    
    let force = false;
    if (activeStats.pendingMembers > 0) {
      if (!confirm(`There are ${activeStats.pendingMembers} members who haven't completed all their handovers. Do you want to force close this cycle anyway?`)) {
        return;
      }
      force = true;
    } else {
      if (!confirm("Are you sure you want to close the current cycle?")) return;
    }

    startTransition(async () => {
      const res = await closeCycle(activeStats.cycle.id, force);
      if (res.success) {
        alert("Cycle closed successfully.");
        fetchCycles();
      } else {
        alert(res.error || "Failed to close cycle.");
      }
    });
  };

  return (
    <div className="space-y-6">
      <NewCycleModal 
        isOpen={isNewCycleModalOpen} 
        onClose={() => {
          setIsNewCycleModalOpen(false);
          fetchCycles();
        }}
        members={members}
      />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Cycle Management</h2>
          <p className="text-muted-foreground mt-1">Manage active cycles, reset states, and configure handovers.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {!activeStats && (
            <button 
              onClick={() => setIsNewCycleModalOpen(true)}
              className="flex-1 sm:flex-none min-h-[44px] flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.3)]"
            >
              <Plus className="w-4 h-4" /> Start New Cycle
            </button>
          )}
          {activeStats && (
            <button 
              onClick={handleCloseCycle}
              disabled={isPending}
              className="flex-1 sm:flex-none min-h-[44px] flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-destructive text-destructive-foreground text-sm font-medium hover:bg-destructive/90 transition-colors shadow-[0_0_15px_rgba(239,68,68,0.3)]"
            >
              <Archive className="w-4 h-4" /> {isPending ? "Closing..." : "Close Current Cycle"}
            </button>
          )}
        </div>
      </div>

      {activeStats ? (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-primary/10 border border-primary/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Activity className="w-5 h-5 text-primary" />
                <h3 className="text-xl font-bold text-primary">Active Cycle: {activeStats.cycle.name}</h3>
              </div>
              <p className="text-sm text-primary/80">Started on {new Date(activeStats.cycle.startDate).toLocaleDateString()}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-xl bg-background/50 border border-border/50 text-sm font-medium">
                Maximum Contributions/Member: <span className="text-foreground">{activeStats.cycle.maxCollections}</span>
              </div>
              <div className="px-4 py-2 rounded-xl bg-background/50 border border-border/50 text-sm font-medium">
                Target Contribution: <span className="text-foreground">{formatCurrency(activeStats.cycle.contributionAmount)}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Members" value={activeStats.totalMembers} icon={<CheckCircle2 className="w-5 h-5 text-accent" />} />
            <StatCard title="Members Completed" value={activeStats.completedMembers} icon={<CheckCircle2 className="w-5 h-5 text-primary" />} />
            <StatCard title="Members Pending" value={activeStats.pendingMembers} icon={<Clock className="w-5 h-5 text-amber-500" />} />
            <StatCard title="Cycle Progress" value={activeStats.totalMembers > 0 ? (activeStats.completedMembers / activeStats.totalMembers) * 100 : 0} suffix="%" icon={<RefreshCw className="w-5 h-5 text-blue-500" />} />
          </div>

          {/* Member Progress Section */}
          <div>
            <h3 className="text-lg font-bold tracking-tight text-foreground mb-4">Member Collection Progress</h3>
            <GlassCard className="border-border/30 bg-background/50 overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-border/20 border-b border-border/20">
                {activeStats.memberProgress?.map((member: any) => (
                  <div key={member.id} className="p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors border-b border-border/20 sm:border-b-0">
                    <div>
                      <p className="font-medium text-sm">{member.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Progress: {member.current} / {member.max}</p>
                    </div>
                    {member.isCompleted ? (
                      <span className="flex items-center gap-1 text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Completed
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs font-medium text-amber-500 bg-amber-500/10 px-2 py-1 rounded-full">
                        <Clock className="w-3 h-3" /> {member.max - member.current} Left
                      </span>
                    )}
                  </div>
                ))}
              </div>
              {(!activeStats.memberProgress || activeStats.memberProgress.length === 0) && (
                 <div className="p-8 text-center text-muted-foreground">No active members found.</div>
              )}
            </GlassCard>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard title="Total Contributions" value={activeStats.totalContributions} isCurrency={true} icon={<Plus className="w-5 h-5 text-primary" />} />
            <StatCard title="Total Handovers" value={activeStats.totalHandovers} isCurrency={true} icon={<Archive className="w-5 h-5 text-accent" />} />
          </div>
        </div>
      ) : (
        <GlassCard className="p-12 border-border/30 bg-background/50 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-1">No Active Cycle</h3>
          <p className="text-muted-foreground max-w-md mb-6">There is currently no active fund cycle running. Start a new cycle to accept contributions and process handovers.</p>
          <button 
            onClick={() => setIsNewCycleModalOpen(true)}
            className="min-h-[44px] flex items-center justify-center gap-2 px-6 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.3)]"
          >
            <Plus className="w-4 h-4" /> Start New Cycle
          </button>
        </GlassCard>
      )}

      <div>
        <h3 className="text-xl font-bold tracking-tight text-foreground mb-4">Cycle History</h3>
        <GlassCard className="border-border/30 bg-background/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-white/5 border-b border-border/20">
                <tr>
                  <th className="px-6 py-4 font-medium">Cycle Name</th>
                  <th className="px-6 py-4 font-medium">Start Date</th>
                  <th className="px-6 py-4 font-medium">End Date</th>
                  <th className="px-6 py-4 font-medium text-right">Target Contribution</th>
                  <th className="px-6 py-4 font-medium text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/20">
                {cycles.filter(c => c.status === "ARCHIVED").length > 0 ? (
                  cycles.filter(c => c.status === "ARCHIVED").map((cycle) => (
                    <tr key={cycle.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4 font-medium">{cycle.name}</td>
                      <td className="px-6 py-4 text-muted-foreground">{new Date(cycle.startDate).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-muted-foreground">{cycle.endDate ? new Date(cycle.endDate).toLocaleDateString() : '-'}</td>
                      <td className="px-6 py-4 text-right font-medium">{formatCurrency(cycle.contributionAmount)}</td>
                      <td className="px-6 py-4 text-center">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium border bg-white/5 text-muted-foreground border-white/10">
                          {cycle.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                      No archived cycles found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
