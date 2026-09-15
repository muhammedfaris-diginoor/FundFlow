"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getMemberFinancialStats } from "./calculations";

export async function getActiveCycle() {
  try {
    return await prisma.cycle.findFirst({
      where: { status: "ACTIVE" },
      orderBy: { createdAt: 'desc' }
    });
  } catch (error) {
    return null;
  }
}

export async function getCycles() {
  try {
    return await prisma.cycle.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { contributions: true, handovers: true }
        }
      }
    });
  } catch (error) {
    return [];
  }
}

export async function getCycleStats(cycleId: string) {
  try {
    const cycle = await prisma.cycle.findUnique({ where: { id: cycleId } });
    if (!cycle) return null;

    const activeMembers = await prisma.member.findMany({
      where: { status: "ACTIVE" }
    });

    const totalMembers = activeMembers.length;
    let completedMembers = 0;
    
    // Process member progress dynamically via shared calculation utility
    const memberProgress = [];
    for (const m of activeMembers) {
      const stats = await getMemberFinancialStats(m.id);
      // Wait! getMemberFinancialStats only gives stats for the ACTIVE cycle. 
      // If cycleId != activeCycle.id, we might need a separate logic, but usually this page looks at active cycle. 
      // I'll calculate it specifically for this cycleId directly from DB to be bulletproof.
      const handoverStats = await prisma.fundHandover.aggregate({
          where: { recipientId: m.id, cycleId: cycle.id, status: "COMPLETED" },
          _count: { id: true }
        });
        const current = Number(handoverStats._count.id || 0);
      const finSettings = await prisma.financialSettings.findFirst();
        const max = Number(finSettings?.defaultMaxCollections || 0);
      const isCompleted = current >= max;
      
      if (isCompleted) {
        completedMembers++;
      }
      
      memberProgress.push({
        id: m.id,
        name: m.name,
        current,
        max,
        isCompleted
      });
    }

    const pendingMembers = totalMembers - completedMembers;

    const contributions = await prisma.contribution.aggregate({
      _sum: { amount: true },
      where: { cycleId, status: "COMPLETED" }
    });

    const handovers = await prisma.fundHandover.aggregate({
      _sum: { amount: true },
      where: { cycleId, status: "COMPLETED" }
    });

    return {
      cycle,
      totalMembers,
      completedMembers,
      pendingMembers,
      totalContributions: Number(contributions._sum.amount || 0),
      totalHandovers: Number(handovers._sum.amount || 0),
      memberProgress
    };
  } catch (error) {
    return null;
  }
}

export async function closeCycle(cycleId: string, forceClose: boolean = false) {
  try {
    const cycle = await prisma.cycle.findUnique({ where: { id: cycleId } });
    if (!cycle) return { success: false, error: "Cycle not found." };

    const activeMembers = await prisma.member.findMany({
      where: { status: "ACTIVE" }
    });
    
    // Check if any member has current < maximum contributions for this cycle specifically
    let pendingExists = false;
    for (const m of activeMembers) {
      const handoverStats = await prisma.fundHandover.aggregate({
        where: { recipientId: m.id, cycleId: cycle.id, status: "COMPLETED" },
        _count: { id: true }
      });
      const current = Number(handoverStats._count.id || 0);
      const finSettings = await prisma.financialSettings.findFirst();
      const max = Number(finSettings?.defaultMaxCollections || 0);
      if (current < max) {
        pendingExists = true;
        break;
      }
    }

    if (pendingExists && !forceClose) {
      return { success: false, error: "Cannot close cycle. Pending handovers exist." };
    }

    await prisma.cycle.update({
      where: { id: cycleId },
      data: { status: "ARCHIVED", endDate: new Date() }
    });

    revalidatePath('/dashboard/cycles');
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to close cycle." };
  }
}

export async function createNewCycle(data: { name: string, startDate: Date, contributionAmount: number, targetAmount: number, maxCollections: number, membersToActivate: string[], membersToDeactivate: string[] }) {
  try {
    const existingActive = await prisma.cycle.findFirst({
      where: { status: "ACTIVE" }
    });

    if (existingActive) {
      return { success: false, error: "An active cycle already exists. Close it first." };
    }

    // Process members
    if (data.membersToActivate.length > 0) {
      await prisma.member.updateMany({
        where: { id: { in: data.membersToActivate } },
        data: { status: "ACTIVE" }
      });
    }

    if (data.membersToDeactivate.length > 0) {
      await prisma.member.updateMany({
        where: { id: { in: data.membersToDeactivate } },
        data: { status: "INACTIVE" }
      });
    }

    // Since we don't rely on Member stored values anymore, we don't strictly need to reset them.
    // However, for safety/legacy fallback, we'll reset them here safely.
    await prisma.member.updateMany({
      where: { status: "ACTIVE" },
      data: {
        totalContribution: 0,
        totalReceived: 0,
        currentCollections: 0, 
        hasReceivedHandover: false, 
        portfolioTarget: Number(data.targetAmount || 0)
      }
    });

    const newCycle = await prisma.cycle.create({
      data: {
        name: data.name,
        startDate: data.startDate,
        contributionAmount: Number(data.contributionAmount || 0),
        targetAmount: Number(data.targetAmount || 0),
        maxCollections: Number(data.maxCollections || 0),
        status: "ACTIVE"
      }
    });

    revalidatePath('/dashboard/cycles');
    return { success: true, cycle: newCycle };
  } catch (error) {
    return { success: false, error: "Failed to create cycle." };
  }
}
