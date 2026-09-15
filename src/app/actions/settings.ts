"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getSystemSettings() {
  try {
    let settings = await prisma.systemSettings.findFirst();
    if (!settings) {
      settings = await prisma.systemSettings.create({
        data: {
          systemName: "FundFlow",
          organizationName: "Organization",
          currencySymbol: "₹",
          contactEmail: "",
          contactPhone: "",
          address: ""
        }
      });
    }
    return { success: true, data: settings };
  } catch (error: any) {
    console.error("Database error in getSystemSettings:", error);
    return { success: false, error: "Failed to fetch system settings" };
  }
}

export async function updateSystemSettings(data: any) {
  try {
    const settings = await prisma.systemSettings.findFirst();
    if (!settings) throw new Error("Settings not found");

    const updated = await prisma.systemSettings.update({
      where: { id: settings.id },
      data: {
        systemName: data.systemName,
        organizationName: data.organizationName,
        currencySymbol: data.currencySymbol,
        logoUrl: data.logoUrl,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        address: data.address
      }
    });

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard");
    revalidatePath("/members", "layout");
    revalidatePath("/dashboard/cycles");
    return { success: true, data: updated };
  } catch (error: any) {
    console.error("Database error in updateSystemSettings:", error);
    return { success: false, error: "Failed to update system settings" };
  }
}

export async function getFinancialSettings() {
  try {
    let settings = await prisma.financialSettings.findFirst();
    if (!settings) {
      settings = await prisma.financialSettings.create({
        data: {
          defaultContributionAmount: 5000,
          defaultMaxCollections: 1,
          lateFee: 0,
          autoRecalculate: true
        }
      });
    }
    return { success: true, data: settings };
  } catch (error: any) {
    console.error("Database error in getFinancialSettings:", error);
    return { success: false, error: "Failed to fetch financial settings" };
  }
}

export async function updateFinancialSettings(data: any) {
  try {
    const settings = await prisma.financialSettings.findFirst();
    if (!settings) throw new Error("Settings not found");

    const updated = await prisma.financialSettings.update({
      where: { id: settings.id },
      data: {
        defaultContributionAmount: Number(data.defaultContributionAmount) || 5000,
        defaultMaxCollections: Number(data.defaultMaxCollections) || 1,
        lateFee: Number(data.lateFee) || 0,
        autoRecalculate: Boolean(data.autoRecalculate)
      }
    });

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard");
    return { success: true, data: updated };
  } catch (error: any) {
    console.error("Database error in updateFinancialSettings:", error);
    return { success: false, error: "Failed to update financial settings" };
  }
}

export async function exportContributionsCSV() {
  try {
    const contributions = await prisma.contribution.findMany({
      include: { member: true },
      orderBy: { paymentDate: 'desc' }
    });

    const header = "ID,Member Name,Amount,Date,Status,Notes\n";
    const rows = contributions.map(c => 
      `"${c.id}","${c.member.name}",${c.amount},"${c.paymentDate.toISOString().split('T')[0]}","${c.status}","${c.notes || ''}"`
    ).join("\n");

    return { success: true, csv: header + rows };
  } catch (error: any) {
    return { success: false, error: "Failed to export CSV" };
  }
}

export async function exportMembersCSV() {
  try {
    const members = await prisma.member.findMany({
      orderBy: { joinedAt: 'desc' }
    });

    const header = "ID,Name,Phone,Place,Total Contribution,Total Received,Status,Joined At\n";
    const rows = members.map(m => 
      `"${m.memberId}","${m.name}","${m.phone}","${m.place}",${m.totalContribution},${m.totalReceived},"${m.status}","${m.joinedAt.toISOString().split('T')[0]}"`
    ).join("\n");

    return { success: true, csv: header + rows };
  } catch (error: any) {
    return { success: false, error: "Failed to export CSV" };
  }
}
