import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/auth";
import { availablePortions, minPortions } from "@/lib/product";
import { PageHeader } from "@/components/ui/PageHeader";
import { SaleForm } from "@/components/sales/SaleForm";

export default async function OwnerSalesPage() {
  await requireOwner();

  const products = await prisma.product.findMany({
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  const saleProducts = products.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    salePrice: p.salePrice,
    stock: availablePortions(p),
    minStock: minPortions(p),
  }));

  return (
    <>
      <PageHeader title="Продажи" description="Оформление продажи, как у продавца" />
      <SaleForm products={saleProducts} />
    </>
  );
}
