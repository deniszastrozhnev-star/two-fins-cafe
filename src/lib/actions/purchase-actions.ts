"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/auth";

export async function createPurchaseAction(formData: FormData) {
  await requireOwner();

  const productId = String(formData.get("productId") ?? "");
  const quantity = Math.trunc(Number(formData.get("quantity") ?? 0));
  const amount = Math.trunc(Number(formData.get("amount") ?? 0));
  const dateRaw = String(formData.get("date") ?? "");

  if (!productId || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(amount) || amount <= 0) {
    throw new Error("Заполните товар, количество и сумму закупки");
  }

  const date = dateRaw ? new Date(dateRaw) : new Date();
  if (Number.isNaN(date.getTime())) {
    throw new Error("Некорректная дата");
  }

  const unitCost = Math.round(amount / quantity);

  await prisma.$transaction([
    prisma.purchase.create({ data: { productId, quantity, amount, date } }),
    prisma.product.update({
      where: { id: productId },
      data: { stock: { increment: quantity }, costPrice: unitCost },
    }),
  ]);

  revalidatePath("/owner/purchases");
  revalidatePath("/owner/products");
  revalidatePath("/owner/reports");
  redirect("/owner/purchases");
}
