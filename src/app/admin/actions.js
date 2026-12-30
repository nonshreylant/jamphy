"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { ADMIN_COOKIE_NAME } from "@/lib/adminSession";
import { isAdminRequest } from "@/lib/requireAdmin";

export async function adminLogout() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/admin/login");
}

export async function updateReportStatus(reportId, newStatus) {
  if (!(await isAdminRequest())) throw new Error("Unauthorized");

  try {
    await prisma.report.update({
      where: { id: reportId },
      data: { status: newStatus }
    });
    revalidatePath("/admin");
  } catch (error) {
    console.error("Failed to update report:", error);
  }
}
