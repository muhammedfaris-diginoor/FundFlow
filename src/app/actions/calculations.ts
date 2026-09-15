import { Prisma } from "@/generated/client";
import { prisma } from "@/lib/prisma";

export async function getSystemFinancialStats() {
  const activeCycle = await prisma.cycle.findFirst({
    where: { status: 'ACTIVE' }
  });

  const finSettings = await prisma.financialSettings.findFirst();

  const requiredContributionPerMember = activeCycle 
    ? Number(activeCycle.contributionAmount || 0) * Number(activeCycle.maxCollections || 0) 
    : (Number(finSettings?.defaultContributionAmount || 0) * Number(finSettings?.defaultMaxCollections || 0));

  const activeMembers = await prisma.member.findMany({ 
    where: { status: 'ACTIVE' },
    include: {
      contributions: {
        where: { status: 'COMPLETED' }
      }
    }
  });

  const totalMembers = activeMembers.length;
  
  const contributionStats = await prisma.contribution.aggregate({
    where: { status: "COMPLETED" },
    _sum: { amount: true },
    _count: { id: true }
  });

  const totalContributions = Number(contributionStats._sum.amount || 0);
  const contributionCount = Number(contributionStats._count.id || 0);

  const handoverStats = await prisma.fundHandover.aggregate({
    where: { status: "COMPLETED" },
    _sum: { amount: true }
  });

  const totalHandovers = Number(handoverStats._sum.amount || 0);
  
  // Available cash balance calculated separately
  const availableCashBalance = totalContributions - totalHandovers;
  
  let totalOutstandingContributions = 0;
  let totalCreditBalance = 0;

  const memberStats = activeMembers.map(member => {
    const paid = member.contributions.reduce((sum, c) => sum + Number(c.amount || 0), 0);
    const target = Number(requiredContributionPerMember || 0);
    const outstanding = Math.max(0, target - paid);
    const credit = Math.max(0, paid - target);
    
    totalOutstandingContributions += outstanding;
    totalCreditBalance += credit;

    return {
      id: member.id,
      name: member.name,
      outstandingContribution: outstanding,
      totalContribution: paid
    };
  });

  // Beneficiary Receivables: sum of unpaid contributor obligations
  const totalBeneficiaryReceivables = totalOutstandingContributions;

  return {
    totalMembers,
    totalContributions,
    contributionCount,
    totalHandovers,
    availableCashBalance,
    totalOutstandingContributions,
    totalBeneficiaryReceivables,
    totalCreditBalance,
    requiredContributionPerMember, activeCycle, memberStats,
    finSettings
  };
}

export async function getMemberFinancialStats(memberId: string) {
  const activeCycle = await prisma.cycle.findFirst({
    where: { status: 'ACTIVE' }
  });

  const finSettings = await prisma.financialSettings.findFirst();

  const requiredContribution = activeCycle 
    ? Number(activeCycle.contributionAmount || 0) * Number(activeCycle.maxCollections || 0) 
    : (Number(finSettings?.defaultContributionAmount || 0) * Number(finSettings?.defaultMaxCollections || 0));

  const contributionStats = await prisma.contribution.aggregate({
    where: { memberId, status: "COMPLETED" },
    _sum: { amount: true },
    _count: { id: true }
  });

  const totalContribution = Number(contributionStats._sum.amount || 0);

  const handoverStats = await prisma.fundHandover.aggregate({
    where: { recipientId: memberId, status: "COMPLETED" },
    _sum: { amount: true },
    _count: { id: true }
  });

  const totalReceived = Number(handoverStats._sum.amount || 0);
  const handoverCount = Number(handoverStats._count.id || 0);
  
  const target = Number(requiredContribution || 0);
  const paid = Number(totalContribution || 0);
  const outstandingContribution = Math.max(0, target - paid);
  const creditBalance = Math.max(0, paid - target);

  const finalMaxCollections = Number(finSettings?.defaultMaxCollections || 0);

  // Beneficiary Section Calculations (Requires looking at all members)
  const activeMembers = await prisma.member.findMany({ 
    where: { status: 'ACTIVE' },
    include: {
      contributions: {
        where: { status: 'COMPLETED' }
      }
    }
  });

  let beneficiaryPending = 0;
  const pendingContributors: Array<{ name: string, outstanding: number }> = [];

  activeMembers.forEach(m => {
    const paid = m.contributions.reduce((sum, c) => sum + Number(c.amount || 0), 0);
    const target = Number(requiredContribution || 0);
    const outstanding = Math.max(0, target - paid);
    if (outstanding > 0) {
      beneficiaryPending += outstanding;
      pendingContributors.push({ name: m.name, outstanding });
    }
  });

  return {
    totalContribution,
    requiredContribution,
    outstandingContribution,
    creditBalance,
    
    handoverCount,
    totalReceived,
    beneficiaryPending,
    pendingContributors,
    
    activeCycle,
    finSettings,
    finalMaxCollections
  };
}

export async function recalculateMemberTotals(memberId: string, tx: Prisma.TransactionClient) {
  // We no longer rely on stored totals for the progress display, 
  // but we update them here just for legacy safety or index caching if needed.
  // The UI will fetch purely dynamic stats from getMemberFinancialStats.
  const contributionStats = await tx.contribution.aggregate({
    where: { memberId, status: "COMPLETED" },
    _sum: { amount: true },
    _count: { id: true }
  });

  const totalContribution = Number(contributionStats._sum.amount || 0);

  const handoverStats = await tx.fundHandover.aggregate({
    where: { recipientId: memberId, status: "COMPLETED" },
    _sum: { amount: true },
    _count: { id: true }
  });

  const totalReceived = Number(handoverStats._sum.amount || 0);
  const handoverCount = Number(handoverStats._count.id || 0);

  const activeCycle = await tx.cycle.findFirst({
    where: { status: 'ACTIVE' }
  });

  const finSettings = await tx.financialSettings.findFirst();

  const requiredContribution = activeCycle 
    ? Number(activeCycle.contributionAmount) * Number(activeCycle.maxCollections) 
    : (Number(finSettings?.defaultContributionAmount || 0) * Number(finSettings?.defaultMaxCollections || 0));

  await tx.member.update({
    where: { id: memberId },
    data: {
      totalContribution,
      currentCollections: handoverCount, // Legacy mapped to handover
      totalReceived,
      portfolioTarget: requiredContribution,
      hasReceivedHandover: handoverCount > 0
    }
  });
}
