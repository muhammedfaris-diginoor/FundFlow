"use client";

import React, { useState, useEffect } from "react";
import { getMembersList } from "@/app/actions/members";
import { getAdminDashboardStats } from "@/app/actions/dashboard";
import { AddContributionModal } from "@/components/admin/AddContributionModal";
import { AddHandoverModal } from "@/components/admin/AddHandoverModal";
import { AdminAnalytics } from "@/components/admin/AdminAnalytics";
import { GlassCard } from "@/components/ui/GlassCard";
import { StatCard } from "@/components/ui/StatCard";
import { 
  Wallet, 
  Users, 
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  AlertCircle,
  CheckCircle2
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function AdminDashboard() {
  const [members, setMembers] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isHandoverOpen, setIsHandoverOpen] = useState(false);
  const [isContributionOpen, setIsContributionOpen] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [membersData, statsData] = await Promise.all([
        getMembersList(),
        getAdminDashboardStats()
      ]);
      setMembers(membersData || []);
      setStats(statsData || {
        totalMembers: 0,
        totalContributions: 0,
        totalHandovers: 0,
        availableCashBalance: 0,
        totalOutstandingContributions: 0,
        totalBeneficiaryReceivables: 0,
        totalCreditBalance: 0,
        pendingList: [],
        analytics: null
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            System overview and performance metrics
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <button 
            onClick={() => setIsHandoverOpen(true)}
            className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-accent text-accent-foreground text-sm font-medium hover:bg-accent/90 transition-colors shadow-[0_0_15px_rgba(234,179,8,0.2)]"
          >
            + Add Handover
          </button>
          <button 
            onClick={() => setIsContributionOpen(true)}
            className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.3)]"
          >
            + New Contribution
          </button>
        </div>
      </div>

      <AddHandoverModal 
        isOpen={isHandoverOpen} 
        onClose={() => { setIsHandoverOpen(false); fetchDashboardData(); }} 
        members={members} 
      />
      <AddContributionModal 
        isOpen={isContributionOpen} 
        onClose={() => { setIsContributionOpen(false); fetchDashboardData(); }} 
        members={members} 
      />

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-8">
            <StatCard
              title="Total Contributions"
              value={stats.totalContributions}
              isCurrency={true}
              icon={<ArrowDownRight className="w-5 h-5 text-emerald-400" />}
            />
            <StatCard
              title="Total Distributed Funds"
              value={stats.totalHandovers}
              isCurrency={true}
              icon={<ArrowUpRight className="w-5 h-5 text-amber-400" />}
            />
            <StatCard
              title="Available Balance"
              value={stats.availableCashBalance}
              isCurrency={true}
              className="border-primary/20 bg-primary/5"
              icon={<Wallet className="w-5 h-5 text-primary" />}
            />
            <StatCard
              title="Pending Contributions"
              value={stats.totalOutstandingContributions}
              isCurrency={true}
              icon={<Clock className="w-5 h-5 text-destructive" />}
            />
            <StatCard
              title="Outstanding Distributions"
              value={stats.totalBeneficiaryReceivables}
              isCurrency={true}
              icon={<Users className="w-5 h-5 text-accent" />}
            />
            <StatCard
              title="Advance Credits"
              value={stats.totalCreditBalance}
              isCurrency={true}
              icon={<CheckCircle2 className="w-5 h-5 text-emerald-400" />}
            />
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <AdminAnalytics 
                data={stats.analytics} 
                totalContributions={stats.totalContributions}
                totalHandovers={stats.totalHandovers}
              />
            </div>

            <div className="space-y-8">
              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-semibold text-lg">Pending Contributions List</h3>
                </div>
                
                <div className="space-y-4">
                  {stats.pendingList && stats.pendingList.length > 0 ? (
                    stats.pendingList.map((member: any) => (
                      <div key={member.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-secondary/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center text-destructive font-medium">
                            {member.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-sm">{member.name}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <AlertCircle className="w-3 h-3 text-destructive" />
                              Pending
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-sm text-destructive">{formatCurrency(Number(member.outstandingContribution || 0))}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-muted-foreground">
                      No pending contributions found.
                    </div>
                  )}
                </div>
              </GlassCard>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
