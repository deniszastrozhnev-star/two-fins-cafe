"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/auth";

function readInt(formData: FormData, key: string): number {
  const raw = String(formData.get(key) ?? "").trim();
  const n = Number(raw);
  return Number.isFinite(n) ? Math.trunc(n) : 0;
}

export async function createProductAction(formData: FormData) {
  await requireOwner();

  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const salePrice = readInt(formData, "salePrice");
  const minStock = readInt(formData, "minStock");

  if (!name || !category || salePrice <= 0) {
    throw new Error("Заполните название, категорию и цену продажи");
  }

  await prisma.product.create({
    data: { name, category, salePrice, minStock: Math.max(0, minStock) },
  });

  revalidatePath("/owner/products");
  redirect("/owner/products");
}

export async function updateProductAction(formData: FormData) {
  await requireOwner();

  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Не найден товар");

  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const salePrice = readInt(formData, "salePrice");
  const minStock = readInt(formData, "minStock");

  if (!name || !category || salePrice <= 0) {
    throw new Error("Заполните название, категорию и цену продажи");
  }

  await prisma.product.update({
    where: { id },
    data: { name, category, salePrice, minStock: Math.max(0, minStock) },
  });

  revalidatePath("/owner/products");
  redirect("/owner/products");
}
