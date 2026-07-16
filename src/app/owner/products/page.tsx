import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/auth";
import { formatRub } from "@/lib/money";
import { stockTone, stockLabel } from "@/lib/stock";
import { availablePortions, costPerPortion, formatStock, unitLabel } from "@/lib/product";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/Button";

export default async function ProductsPage() {
  await requireOwner();

  const products = await prisma.product.findMany({
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  return (
    <>
      <PageHeader
        title="Товары"
        description="Каталог, цены и остатки на складе"
        action={<LinkButton href="/owner/products/new">+ Добавить товар</LinkButton>}
      />

      {products.length === 0 ? (
        <EmptyState
          title="Пока нет ни одного товара"
          description="Добавьте первый товар, чтобы начать вести склад и продажи."
          action={<LinkButton href="/owner/products/new">Добавить товар</LinkButton>}
        />
      ) : (
        <Card>
          <CardBody className="flex flex-col divide-y divide-white/10 p-0">
            {products.map((product) => {
              const tone = stockTone(product.stock, product.minStock);
              const label = stockLabel(product.stock, product.minStock);
              const isRaw = product.type === "RAW_MATERIAL";
              return (
                <Link
                  key={product.id}
                  href={`/owner/products/${product.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition hover:bg-white/5 sm:px-5"
                >
                  <div>
                    <p className="font-medium">
                      {product.name}
                      {isRaw && (
                        <span className="ml-2 text-xs font-normal text-brand-text/40">
                          сырьё
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-brand-text/50">
                      {product.category} · продажа {formatRub(product.salePrice)}
                      {isRaw
                        ? ` · сырьё ${formatRub(product.costPrice)}/${unitLabel(product)} · себестоимость порции ${formatRub(costPerPortion(product))}`
                        : ` · закупка ${formatRub(product.costPrice)}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {label && <Badge tone={tone ?? "neutral"}>{label}</Badge>}
                    <Badge tone="neutral">
                      остаток: {formatStock(product)}{" "}
                      {isRaw
                        ? `(мин. ${product.minStock} ${unitLabel(product)})`
                        : `(мин. ${product.minStock})`}
                    </Badge>
                    {isRaw && <Badge tone="cyan">≈ {availablePortions(product)} порций</Badge>}
                  </div>
                </Link>
              );
            })}
          </CardBody>
        </Card>
      )}
    </>
  );
}
