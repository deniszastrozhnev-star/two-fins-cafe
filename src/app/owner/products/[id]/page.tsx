import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/auth";
import { updateProductAction } from "@/lib/actions/product-actions";
import { formatRub } from "@/lib/money";
import { costPerPortion, formatStock, unitLabel } from "@/lib/product";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { ProductForm } from "@/components/owner/ProductForm";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireOwner();
  const { id } = await params;

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) notFound();

  const description =
    product.type === "RAW_MATERIAL"
      ? `Остаток сырья: ${formatStock(product)} · цена сырья: ${formatRub(product.costPrice)}/${unitLabel(product)} (обновляется приходом) · себестоимость порции: ${formatRub(costPerPortion(product))}`
      : `Остаток: ${formatStock(product)} · закупочная цена: ${formatRub(product.costPrice)} (обновляется приходом)`;

  return (
    <>
      <PageHeader title={product.name} description={description} />
      <Card className="max-w-xl">
        <CardBody>
          <ProductForm action={updateProductAction} initial={product} />
        </CardBody>
      </Card>
    </>
  );
}
