"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getAnnouncements() {
  try {
    return await prisma.announcement.findMany({
      orderBy: { createdAt: 'desc' }
    });
  } catch (error) {
    console.error("Prisma error in getAnnouncements:", error);
    return [];
  }
}

export async function getActiveAnnouncements() {
  try {
    return await prisma.announcement.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: 'desc' }
    });
  } catch (error) {
    console.error("Prisma error in getActiveAnnouncements:", error);
    return [];
  }
}

export async function createAnnouncement(data: { title: string, content: string, type: string, isPublished: boolean }) {
  try {
    const announcement = await prisma.announcement.create({
      data
    });
    revalidatePath('/dashboard/announcements');
    return { success: true, announcement };
  } catch (error) {
    console.error("Prisma error in createAnnouncement:", error);
    return { success: false, error: "Failed to create announcement" };
  }
}

export async function updateAnnouncement(id: string, data: any) {
  try {
    await prisma.announcement.update({
      where: { id },
      data
    });
    revalidatePath('/dashboard/announcements');
    return { success: true };
  } catch (error) {
    console.error("Prisma error in updateAnnouncement:", error);
    return { success: false, error: "Failed to update announcement" };
  }
}

export async function deleteAnnouncement(id: string) {
  try {
    await prisma.announcement.delete({ where: { id } });
    revalidatePath('/dashboard/announcements');
    return { success: true };
  } catch (error) {
    console.error("Prisma error in deleteAnnouncement:", error);
    return { success: false, error: "Failed to delete announcement" };
  }
}
