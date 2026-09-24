"use server";
import { recalculateMemberTotals } from "./calculations";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function addContribution(data: {
  memberId: string;
  amount: number;
  date: Date;
  cycleId?: string;
  description?: string;
}) {
  try {
    const newContribution = await prisma.$transaction(async (tx) => {
      const created = await tx.contribution.create({
        data: {
          amount: data.amount,
          paymentDate: new Date(data.date),
          notes: data.description,
          memberId: data.memberId,
          ...(data.cycleId && { cycleId: data.cycleId }),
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
return { success: true, data: newContribution };
  } catch (error: any) {
    console.error("Error adding contribution:", error);
    return { success: false, error: error.message };
  }
}

export async function getContributionsList(page: number = 1, pageSize: number = 50, search: string = "", status: string = "ALL") {
  try {
    const where: any = {};
    if (status !== "ALL") where.status = status;
    if (search) {
      where.OR = [
        { member: { name: { contains: search, mode: 'insensitive' } } },
        { notes: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    const [data, total] = await Promise.all([
      prisma.contribution.findMany({
        where,
        include: {
          member: {
            select: { name: true, memberId: true }
          },
        },
        orderBy: { paymentDate: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize
      }),
      prisma.contribution.count({ where })
    ]);
    return { data: data || [], total };
  } catch (error) {
    console.error("Prisma Database Error in getContributionsList:", error);
    return { data: [], total: 0 };
  }
}

export async function updateContribution(id: string, data: { memberId: string, amount: number, date: Date, notes: string, status: string }) {
  try {
    if (data.amount <= 0) return { success: false, error: "Amount must be greater than 0" };

    const oldCont = await prisma.contribution.findUnique({ where: { id } });
    if (!oldCont) return { success: false, error: "Contribution not found" };

    await prisma.$transaction(async (tx) => {
      await tx.contribution.update({
        where: { id },
        data: {
          memberId: data.memberId,
          amount: data.amount,
          paymentDate: new Date(data.date),
          notes: data.notes,
          status: data.status
        }
      });

      await tx.auditLog.create({
        data: {
          entity: "Contribution",
          entityId: id,
          action: "UPDATE",
          actor: "Admin",
          oldValue: JSON.stringify(oldCont),
          newValue: JSON.stringify(data)
        }
      });

      
      await recalculateMemberTotals(data.memberId, tx);
      if (oldCont.memberId !== data.memberId) {
        await recalculateMemberTotals(oldCont.memberId, tx);
      }
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/contributions");
    revalidatePath("/dashboard/handovers");
    revalidatePath("/members");
    revalidatePath(`/members/${data.memberId}/dashboard`);
    if (oldCont.memberId !== data.memberId) {
      
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/contributions");
    revalidatePath("/dashboard/handovers");
    revalidatePath("/members");
    revalidatePath(`/members/${oldCont.memberId}/dashboard`);
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function deleteContribution(id: string) {
  try {
    const oldCont = await prisma.contribution.findUnique({ where: { id } });
    if (!oldCont) return { success: false, error: "Not found" };

    await prisma.$transaction(async (tx) => {
      await tx.contribution.delete({ where: { id } });

      await tx.auditLog.create({
        data: {
          entity: "Contribution",
          entityId: id,
          action: "DELETE",
          actor: "Admin",
          oldValue: JSON.stringify(oldCont)
        }
      });

      
      await recalculateMemberTotals(oldCont.memberId, tx);
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/contributions");
    revalidatePath("/dashboard/handovers");
    revalidatePath("/members");
    revalidatePath(`/members/${oldCont.memberId}/dashboard`);
    
    return { success: true };
  } catch(err: any) {
    return { success: false, error: err.message };
  }
}