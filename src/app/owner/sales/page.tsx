import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { SaleForm } from "@/components/sales/SaleForm";

export default async function OwnerSalesPage() {
  await requireOwner();

  const products = await prisma.product.findMany({
    select: { id: true, name: true, category: true, salePrice: true, stock: true, minStock: true },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  return (
    <>
      <PageHeader title="Продажи" description="Оформление продажи, как у продавца" />
      <SaleForm products={products} />
    </>
  );
}
