"use server";
import { recalculateMemberTotals } from "./calculations";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { generateTransactionId } from "@/lib/utils/transaction";

export async function addHandover(data: { memberId: string, amount: number, date: Date, notes: string }) {
  try {
    const cycle = await prisma.cycle.findFirst({
      where: { status: "ACTIVE" }
    });

    if (!cycle) return { success: false, error: "No active cycle found." };

    const member = await prisma.member.findUnique({
      where: { id: data.memberId }
    });

    if (!member) return { success: false, error: "Member not found." };

    const handover = await prisma.$transaction(async (tx) => {
      const created = await tx.fundHandover.create({
        data: {
          amount: data.amount,
          handoverDate: data.date,
          notes: data.notes,
          recipientId: data.memberId,
          cycleId: cycle.id
        }
      });

      // Create transaction record
      await tx.transaction.create({
        data: {
          reference: await generateTransactionId(),
          amount: -Math.abs(data.amount),
          type: "Fund Handover",
          status: "COMPLETED",
          description: data.notes || "Fund Handover",
          date: data.date,
          memberId: data.memberId
        }
      });

      
      await recalculateMemberTotals(data.memberId, tx);

      return created;
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/contributions");
    revalidatePath("/dashboard/handovers");
    revalidatePath("/members");
    revalidatePath(`/members/${data.memberId}/dashboard`);
return { success: true, handover };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to process handover." };
  }
}

export async function getHandoversList(page: number = 1, pageSize: number = 50) {
  try {
    const [data, total] = await Promise.all([
      prisma.fundHandover.findMany({
        include: {
          recipient: {
            select: { name: true, memberId: true }
          },
          cycle: {
            select: { name: true }
          }
        },
        orderBy: { handoverDate: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize
      }),
      prisma.fundHandover.count()
    ]);
    return { data: data || [], total };
  } catch (error) {
    return { data: [], total: 0 };
  }
}

export async function getHandoverStats() {
  try {
    const cycle = await prisma.cycle.findFirst({
      where: { status: "ACTIVE" }
    });
    
    if (!cycle) {
      return { totalFundDistributed: 0, membersReceived: 0, membersPending: 0 };
    }

    const handovers = await prisma.fundHandover.aggregate({
      _sum: { amount: true },
      where: { cycleId: cycle.id }
    });

    const activeMembers = await prisma.member.findMany({
      where: { status: "ACTIVE" }
    });

    let membersReceived = 0;
    
    const finSettings = await prisma.financialSettings.findFirst();
    const finalMaxCollections = cycle ? Number(cycle.maxCollections) : Number(finSettings?.defaultMaxCollections || 0);

    for (const m of activeMembers) {
      const handovers = await prisma.fundHandover.aggregate({
        where: { recipientId: m.id, cycleId: cycle.id, status: "COMPLETED" },
        _count: { id: true }
      });
      const received = Number(handovers._count.id || 0);
      if (received >= finalMaxCollections) {
        membersReceived++;
      }
    }

    return {
      totalFundDistributed: handovers._sum.amount || 0,
      membersReceived: membersReceived,
      membersPending: activeMembers.length - membersReceived
    };
  } catch (error) {
    return { totalFundDistributed: 0, membersReceived: 0, membersPending: 0 };
  }
}

export async function updateHandover(id: string, data: { memberId: string, amount: number, date: Date, notes: string, status: string }) {
  try {
    if (data.amount <= 0) return { success: false, error: "Amount must be > 0" };
    
    const old = await prisma.fundHandover.findUnique({ where: { id } });
    if (!old) return { success: false, error: "Handover not found" };

    await prisma.$transaction(async (tx) => {
      await tx.fundHandover.update({
        where: { id },
        data: {
          recipientId: data.memberId,
          amount: data.amount,
          handoverDate: new Date(data.date),
          notes: data.notes,
          status: data.status
        }
      });

      await tx.auditLog.create({
        data: {
          entity: "FundHandover",
          entityId: id,
          action: "UPDATE",
          actor: "Admin",
          oldValue: JSON.stringify(old),
          newValue: JSON.stringify(data)
        }
      });

      
      await recalculateMemberTotals(data.memberId, tx);
      if (old.recipientId !== data.memberId) {
        await recalculateMemberTotals(old.recipientId, tx);
      }
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/contributions");
    revalidatePath("/dashboard/handovers");
    revalidatePath("/members");
    revalidatePath(`/members/${data.memberId}/dashboard`);
    if (old.recipientId !== data.memberId) {
      
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/contributions");
    revalidatePath("/dashboard/handovers");
    revalidatePath("/members");
    revalidatePath(`/members/${old.recipientId}/dashboard`);
    }

    return { success: true };
  } catch(err: any) {
    return { success: false, error: err.message };
  }
}

export async function deleteHandover(id: string) {
  try {
    const old = await prisma.fundHandover.findUnique({ where: { id } });
    if (!old) return { success: false, error: "Not found" };

    await prisma.$transaction(async (tx) => {
      await tx.fundHandover.delete({ where: { id } });

      await tx.auditLog.create({
        data: {
          entity: "FundHandover",
          entityId: id,
          action: "DELETE",
          actor: "Admin",
          oldValue: JSON.stringify(old)
        }
      });

      
      await recalculateMemberTotals(old.recipientId, tx);
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/contributions");
    revalidatePath("/dashboard/handovers");
    revalidatePath("/members");
    revalidatePath(`/members/${old.recipientId}/dashboard`);
    
    return { success: true };
  } catch(err: any) {
    return { success: false, error: err.message };
  }
}