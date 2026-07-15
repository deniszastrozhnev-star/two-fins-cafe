import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { SaleForm } from "@/components/sales/SaleForm";

export default async function SellerSalesPage() {
  await requireUser();

  const products = await prisma.product.findMany({
    select: { id: true, name: true, category: true, salePrice: true, stock: true, minStock: true },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  return (
    <>
      <PageHeader title="Продажа" description="Выберите товары и оформите продажу" />
      <SaleForm products={products} />
    </>
  );
}
