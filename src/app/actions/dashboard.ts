"use server";

import { prisma } from "@/lib/prisma";
import { getSystemFinancialStats } from "./calculations";

import { unstable_cache } from "next/cache";

export const getAdminDashboardStats = unstable_cache(async () => {
  try {
    const stats = await getSystemFinancialStats();

    const pendingList = stats.memberStats
      .filter((m: any) => m.outstandingContribution > 0)
      .map((m: any) => ({
        id: m.id,
        name: m.name,
        outstandingContribution: m.outstandingContribution
      }));

    // Fetch for Analytics concurrently to avoid N+1 and sequential blocking
    const [
      allContributions,
      allHandovers,
      membersByStatus,
      recentConts,
      recentHands,
      recentTrans
    ] = await Promise.all([
      prisma.contribution.findMany({
        where: { status: 'COMPLETED' },
        select: { amount: true, paymentDate: true },
        orderBy: { paymentDate: 'asc' }
      }),
      prisma.fundHandover.findMany({
        where: { status: 'COMPLETED' },
        select: { amount: true, handoverDate: true },
        orderBy: { handoverDate: 'asc' }
      }),
      prisma.member.groupBy({
        by: ['status'],
        _count: { id: true }
      }),
      prisma.contribution.findMany({
        where: { status: 'COMPLETED' },
        orderBy: { paymentDate: 'desc' },
        take: 5,
        include: { member: { select: { name: true } } }
      }),
      prisma.fundHandover.findMany({
        where: { status: 'COMPLETED' },
        orderBy: { handoverDate: 'desc' },
        take: 5,
        include: { recipient: { select: { name: true } } }
      }),
      prisma.transaction.findMany({
        orderBy: { date: 'desc' },
        take: 5,
        include: { member: { select: { name: true } } }
      })
    ]);

    const rawActivity = [
      ...recentConts.map(c => ({
        id: `c-${c.id}`,
        type: 'CONTRIBUTION',
        member: c.member?.name || 'Unknown',
        amount: Number(c.amount || 0),
        date: c.paymentDate,
        action: 'Contribution Added'
      })),
      ...recentHands.map(h => ({
        id: `h-${h.id}`,
        type: 'HANDOVER',
        member: h.recipient?.name || 'Unknown',
        amount: Number(h.amount || 0),
        date: h.handoverDate,
        action: 'Fund Distributed'
      })),
      ...recentTrans.map(t => ({
        id: `t-${t.id}`,
        type: 'TRANSACTION',
        member: t.member?.name || 'Unknown',
        amount: Number(t.amount || 0),
        date: t.date,
        action: t.type === 'CREDIT' ? 'Credited' : 'Debited'
      }))
    ];

    const recentActivity = rawActivity
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 8);

    // Grouping by Date
    const contributionTrendMap = new Map();
    allContributions.forEach(c => {
      const date = new Date(c.paymentDate).toISOString().split('T')[0];
      contributionTrendMap.set(date, (contributionTrendMap.get(date) || 0) + Number(c.amount || 0));
    });
    const contributionTrend = Array.from(contributionTrendMap, ([date, amount]) => ({ date, amount }));

    const handoverTrendMap = new Map();
    allHandovers.forEach(h => {
      const date = new Date(h.handoverDate).toISOString().split('T')[0];
      handoverTrendMap.set(date, (handoverTrendMap.get(date) || 0) + Number(h.amount || 0));
    });
    const handoverTrend = Array.from(handoverTrendMap, ([date, amount]) => ({ date, amount }));

    const memberStatusStats = membersByStatus.map(s => ({
      name: s.status,
      value: Number(s._count.id || 0)
    }));

    return {
      totalMembers: stats.totalMembers,
      totalContributions: stats.totalContributions,
      totalHandovers: stats.totalHandovers,
      
      availableCashBalance: stats.availableCashBalance,
      totalOutstandingContributions: stats.totalOutstandingContributions,
      totalBeneficiaryReceivables: stats.totalBeneficiaryReceivables,
      totalCreditBalance: stats.totalCreditBalance,
      
      pendingList,

      analytics: {
        contributionTrend,
        handoverTrend,
        memberStatusStats,
        recentActivity
      }
    };
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    return null;
  }
}, ["admin-dashboard-stats"], { revalidate: 60, tags: ["dashboard"] });
