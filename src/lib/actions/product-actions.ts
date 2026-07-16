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

function readFloat(formData: FormData, key: string): number {
  const raw = String(formData.get(key) ?? "").trim();
  const n = Number(raw);
  return Number.isFinite(n) ? n : 0;
}

export async function createProductAction(formData: FormData) {
  await requireOwner();

  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const salePrice = readInt(formData, "salePrice");
  const type = String(formData.get("type") ?? "FINISHED_GOOD") === "RAW_MATERIAL" ? "RAW_MATERIAL" : "FINISHED_GOOD";

  if (!name || !category || salePrice <= 0) {
    throw new Error("Заполните название, категорию и цену продажи");
  }

  if (type === "RAW_MATERIAL") {
    const unit = String(formData.get("unit") ?? "") === "L" ? "L" : "KG";
    const yieldPerUnit = readInt(formData, "yieldPerUnit");
    const minStock = readFloat(formData, "minStock");
    if (yieldPerUnit <= 0) {
      throw new Error("Укажите выход порций с единицы сырья");
    }
    await prisma.product.create({
      data: {
        name,
        category,
        salePrice,
        type,
        unit,
        yieldPerUnit,
        minStock: Math.max(0, minStock),
      },
    });
  } else {
    const minStock = readInt(formData, "minStock");
    await prisma.product.create({
      data: { name, category, salePrice, type, minStock: Math.max(0, minStock) },
    });
  }

  revalidatePath("/owner/products");
  redirect("/owner/products");
}

export async function updateProductAction(formData: FormData) {
  await requireOwner();

  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Не найден товар");

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new Error("Товар не найден");

  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const salePrice = readInt(formData, "salePrice");

  if (!name || !category || salePrice <= 0) {
    throw new Error("Заполните название, категорию и цену продажи");
  }

  if (existing.type === "RAW_MATERIAL") {
    const yieldPerUnit = readInt(formData, "yieldPerUnit");
    const minStock = readFloat(formData, "minStock");
    if (yieldPerUnit <= 0) {
      throw new Error("Укажите выход порций с единицы сырья");
    }
    await prisma.product.update({
      where: { id },
      data: { name, category, salePrice, yieldPerUnit, minStock: Math.max(0, minStock) },
    });
  } else {
    const minStock = readInt(formData, "minStock");
    await prisma.product.update({
      where: { id },
      data: { name, category, salePrice, minStock: Math.max(0, minStock) },
    });
  }

  revalidatePath("/owner/products");
  redirect("/owner/products");
}
