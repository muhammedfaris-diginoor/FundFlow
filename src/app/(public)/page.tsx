import React from "react";
import { Hero } from "@/components/sections/Hero";
import { Statistics } from "@/components/sections/Statistics";
import { PublicDashboard } from "@/components/sections/PublicDashboard";
import { getSystemFinancialStats } from "@/app/actions/calculations";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const stats = await getSystemFinancialStats();
  
  const memberStats = stats.memberStats || [];
  
  const totalMembers = Number(stats.totalMembers || 0);

  // 6. Collection Progress = completed contributors / total active members
  const completedContributors = memberStats.filter(m => Number(m.outstandingContribution || 0) <= 0).length;
  
  // 7. Success Rate = members received handover / total members
  const membersReceivedHandover = await prisma.member.count({
    where: { hasReceivedHandover: true, status: 'ACTIVE' }
  });

  // Recent Activity (Anonymous)
  const [recentContributions, recentHandovers, recentMembers] = await Promise.all([
    prisma.contribution.findMany({
      where: { status: 'COMPLETED' },
      orderBy: { paymentDate: 'desc' },
      take: 4,
    }),
    prisma.fundHandover.findMany({
      where: { status: 'COMPLETED' },
      orderBy: { handoverDate: 'desc' },
      take: 4,
    }),
    prisma.member.findMany({
      where: { status: 'ACTIVE' },
      orderBy: { joinedAt: 'desc' },
      take: 2,
    })
  ]);

  const rawActivity = [
    ...recentContributions.map((c: any) => ({
      id: `c-${c.id}`,
      type: 'CONTRIBUTION',
      amount: Number(c.amount || 0),
      date: c.paymentDate
    })),
    ...recentHandovers.map((h: any) => ({
      id: `h-${h.id}`,
      type: 'HANDOVER',
      amount: Number(h.amount || 0),
      date: h.handoverDate
    })),
    ...recentMembers.map((m: any) => ({
      id: `m-${m.id}`,
      type: 'MEMBER',
      amount: 0,
      date: m.joinedAt
    }))
  ];

  const recentActivity = rawActivity
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  const dashboardStats = {
    completedContributors,
    membersReceivedHandover,
    totalMembers,
    recentActivity
  };

  const overviewStats = {
    totalMembers,
    totalContributions: Number(stats.totalContributions || 0),
    totalHandovers: Number(stats.totalHandovers || 0),
    availableCashBalance: Number(stats.availableCashBalance || 0),
    totalPendingAmount: Number(stats.totalOutstandingContributions || 0)
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Hero stats={overviewStats} />
      <Statistics stats={overviewStats} />
      <PublicDashboard stats={dashboardStats} />
    </div>
  );
}
