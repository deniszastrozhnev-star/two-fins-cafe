"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

export type SaleItemInput = { productId: string; quantity: number };
export type SaleResult = { error?: string; total?: number };

export async function createSaleAction(items: SaleItemInput[]): Promise<SaleResult> {
  const user = await requireUser();
  const cleaned = items.filter((i) => Number.isFinite(i.quantity) && i.quantity > 0);

  if (cleaned.length === 0) {
    return { error: "Добавьте хотя бы один товар в продажу" };
  }

  try {
    const total = await prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: cleaned.map((i) => i.productId) } },
      });
      const productById = new Map(products.map((p) => [p.id, p]));

      let totalAmount = 0;
      const saleItemsData = cleaned.map((item) => {
        const product = productById.get(item.productId);
        if (!product) throw new Error("Товар не найден");
        if (product.stock < item.quantity) {
          throw new Error(`Недостаточно на складе: «${product.name}» (осталось ${product.stock})`);
        }
        const lineTotal = product.salePrice * item.quantity;
        totalAmount += lineTotal;
        return {
          productId: product.id,
          quantity: item.quantity,
          unitPrice: product.salePrice,
          unitCost: product.costPrice,
          lineTotal,
        };
      });

      await tx.sale.create({
        data: {
          sellerId: user.id,
          totalAmount,
          items: { create: saleItemsData },
        },
      });

      for (const item of cleaned) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return totalAmount;
    });

    revalidatePath("/seller/sales");
    revalidatePath("/seller/stock");
    revalidatePath("/owner/sales");
    revalidatePath("/owner/products");
    revalidatePath("/owner/reports");

    return { total };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Не удалось оформить продажу" };
  }
}
