import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { formatRub } from "@/lib/money";
import { stockTone, stockLabel } from "@/lib/stock";
import { availablePortions, formatStock } from "@/lib/product";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

export default async function SellerStockPage() {
  await requireUser();

  const products = await prisma.product.findMany({
    select: {
      id: true,
      name: true,
      category: true,
      salePrice: true,
      stock: true,
      minStock: true,
      type: true,
      unit: true,
      yieldPerUnit: true,
    },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  return (
    <>
      <PageHeader title="Остатки" description="Что есть в наличии сейчас" />

      {products.length === 0 ? (
        <EmptyState title="Пока нет товаров" />
      ) : (
        <Card>
          <CardBody className="flex flex-col divide-y divide-white/10 p-0">
            {products.map((product) => {
              const tone = stockTone(product.stock, product.minStock);
              const label = stockLabel(product.stock, product.minStock);
              const isRaw = product.type === "RAW_MATERIAL";
              return (
                <div
                  key={product.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5"
                >
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-xs text-brand-text/50">
                      {product.category} · {formatRub(product.salePrice)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {label && <Badge tone={tone ?? "neutral"}>{label}</Badge>}
                    <Badge tone="neutral">остаток: {formatStock(product)}</Badge>
                    {isRaw && <Badge tone="cyan">≈ {availablePortions(product)} порций</Badge>}
                  </div>
                </div>
              );
            })}
          </CardBody>
        </Card>
      )}
    </>
  );
}
