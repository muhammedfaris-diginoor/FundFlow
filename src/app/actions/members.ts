"use server";
import { getMemberFinancialStats } from "./calculations";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getMembersList(searchQuery?: string, filterStatus?: string, page: number = 1, pageSize: number = 50) {
  try {
    const where: any = {};
    if (searchQuery) {
      where.OR = [
        { name: { contains: searchQuery, mode: 'insensitive' } },
        { memberId: { contains: searchQuery, mode: 'insensitive' } },
        { phone: { contains: searchQuery, mode: 'insensitive' } },
        { place: { contains: searchQuery, mode: 'insensitive' } },
      ];
    }
    if (filterStatus && filterStatus !== 'All') {
      where.status = filterStatus.toUpperCase();
    }

    const [members, total] = await Promise.all([
      prisma.member.findMany({
        where,
        select: {
          id: true,
          memberId: true,
          name: true,
          phone: true,
          place: true,
          status: true,
          joinedAt: true,
          totalContribution: true,
          hasReceivedHandover: true
        },
        orderBy: { joinedAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize
      }),
      prisma.member.count({ where })
    ]);

    return { data: members || [], total };
  } catch (error) {
    console.error("Prisma Database Error in getMembersList:", error);
    return { data: [], total: 0 };
  }
}

export async function createMember(data: any) {
  try {
    const memberId = `MEM-${Math.floor(1000 + Math.random() * 9000)}-${data.name.charAt(0).toUpperCase()}`;
    
    const newMember = await prisma.member.create({
      data: {
        memberId,
        name: data.name,
        phone: data.phone,
        place: data.place,
        totalContribution: Number(data.totalContribution) || 0,
        status: data.status || 'ACTIVE',
        hasReceivedHandover: false,
      }
    });
    
    revalidatePath("/dashboard/members");
    revalidatePath("/members");
    return { success: true, data: newMember };
  } catch (error: any) {
    console.error("Prisma Database Error in createMember:", error);
    return { success: false, error: "Database error: Could not create member." };
  }
}

export async function updateMember(id: string, data: any) {
  try {
    const updated = await prisma.member.update({
      where: { id },
      data: {
        name: data.name,
        phone: data.phone,
        place: data.place,
        totalContribution: Number(data.totalContribution) || 0,
        status: data.status
      }
    });
    
    revalidatePath("/dashboard/members");
    revalidatePath("/members");
    return { success: true, data: updated };
  } catch (error: any) {
    console.error("Prisma Database Error in updateMember:", error);
    return { success: false, error: "Database error: Could not update member." };
  }
}

export async function deleteMember(id: string) {
  try {
    await prisma.member.delete({
      where: { id }
    });
    
    revalidatePath("/dashboard/members");
    revalidatePath("/members");
    return { success: true };
  } catch (error: any) {
    console.error("Prisma Database Error in deleteMember:", error);
    return { success: false, error: "Database error: Could not delete member." };
  }
}

export async function toggleMemberStatus(id: string, currentStatus: string) {
  try {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    await prisma.member.update({
      where: { id },
      data: { status: newStatus }
    });
    
    revalidatePath("/dashboard/members");
    revalidatePath("/members");
    return { success: true, newStatus };
  } catch (error: any) {
    console.error("Prisma Database Error in toggleMemberStatus:", error);
    return { success: false, error: "Database error: Could not toggle status." };
  }
}

export async function getMemberDetails(id: string) {
  try {
    const [member, announcements, paymentDetails, memberStats] = await Promise.all([
      prisma.member.findUnique({
        where: { id },
        include: {
          contributions: { orderBy: { paymentDate: 'desc' } },
          handovers: { orderBy: { handoverDate: 'desc' } }
        }
      }),
      prisma.announcement.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.paymentDetail.findFirst({
        where: { isActive: true },
        orderBy: { createdAt: 'desc' }
      }),
      getMemberFinancialStats(id)
    ]);

    if (!member) return null;

    return {
        ...member,
        totalContribution: memberStats.totalContribution,
        requiredContribution: memberStats.requiredContribution,
        outstandingContribution: memberStats.outstandingContribution,
        creditBalance: memberStats.creditBalance,
        
        handoverCount: memberStats.handoverCount,
        totalReceived: memberStats.totalReceived,
        beneficiaryPending: memberStats.beneficiaryPending,
        pendingContributors: memberStats.pendingContributors,
        
        announcements: announcements || [],
        paymentDetails: paymentDetails || null,
        activeCycle: memberStats.activeCycle || null,
        finalMaxCollections: memberStats.finalMaxCollections
      };
  } catch (error: any) {
    console.error('Prisma Database Error in getMemberDetails:', error);
    return null;
  }
}