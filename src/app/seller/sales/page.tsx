import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { availablePortions, minPortions } from "@/lib/product";
import { PageHeader } from "@/components/ui/PageHeader";
import { SaleForm } from "@/components/sales/SaleForm";

export default async function SellerSalesPage() {
  await requireUser();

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
      <PageHeader title="Продажа" description="Выберите товары и оформите продажу" />
      <SaleForm products={saleProducts} />
    </>
  );
}
