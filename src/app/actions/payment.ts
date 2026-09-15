"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getPaymentDetails() {
  try {
    return await prisma.paymentDetail.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' }
    });
  } catch (error) {
    console.error("Prisma error in getPaymentDetails:", error);
    return null;
  }
}

export async function savePaymentDetails(data: any) {
  try {
    const existing = await prisma.paymentDetail.findFirst({
      where: { isActive: true }
    });

    if (existing) {
      await prisma.paymentDetail.update({
        where: { id: existing.id },
        data
      });
    } else {
      await prisma.paymentDetail.create({
        data: { ...data, isActive: true }
      });
    }
    
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error("Prisma error in savePaymentDetails:", error);
    return { success: false, error: "Failed to save payment details" };
  }
}
