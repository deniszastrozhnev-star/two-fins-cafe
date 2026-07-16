import { prisma } from "@/lib/prisma";
import type { ProductType, RawUnit } from "@prisma/client";

export type ReportPeriod = { from: Date; to: Date };

export type TopProduct = {
  productId: string;
  name: string;
  quantity: number;
  revenue: number;
};

export type LowStockProduct = {
  id: string;
  name: string;
  category: string;
  stock: number;
  minStock: number;
  type: ProductType;
  unit: RawUnit | null;
};

export type ReportData = {
  revenue: number;
  cogs: number;
  profit: number;
  purchaseExpenses: number;
  salesCount: number;
  topProducts: TopProduct[];
  lowStock: LowStockProduct[];
};

export async function getReportData({ from, to }: ReportPeriod): Promise<ReportData> {
  const [saleItems, purchaseAgg, salesCount, products] = await Promise.all([
    prisma.saleItem.findMany({
      where: { sale: { createdAt: { gte: from, lte: to } } },
      include: { product: { select: { name: true } } },
    }),
    prisma.purchase.aggregate({
      _sum: { amount: true },
      where: { date: { gte: from, lte: to } },
    }),
    prisma.sale.count({ where: { createdAt: { gte: from, lte: to } } }),
    prisma.product.findMany({
      select: { id: true, name: true, category: true, stock: true, minStock: true, type: true, unit: true },
      orderBy: { name: "asc" },
    }),
  ]);

  let revenue = 0;
  let cogs = 0;
  const byProduct = new Map<string, TopProduct>();

  for (const item of saleItems) {
    revenue += item.lineTotal;
    cogs += item.unitCost * item.quantity;
    const entry = byProduct.get(item.productId) ?? {
      productId: item.productId,
      name: item.product.name,
      quantity: 0,
      revenue: 0,
    };
    entry.quantity += item.quantity;
    entry.revenue += item.lineTotal;
    byProduct.set(item.productId, entry);
  }

  const topProducts = [...byProduct.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  const lowStock = products.filter((p) => p.stock <= p.minStock);

  return {
    revenue,
    cogs,
    profit: revenue - cogs,
    purchaseExpenses: purchaseAgg._sum.amount ?? 0,
    salesCount,
    topProducts,
    lowStock,
  };
}
