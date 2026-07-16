import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/auth";
import { formatRub } from "@/lib/money";
import { unitLabel } from "@/lib/product";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PurchaseForm } from "@/components/owner/PurchaseForm";

export default async function PurchasesPage() {
  await requireOwner();

  const [products, purchases] = await Promise.all([
    prisma.product.findMany({
      select: { id: true, name: true, category: true, type: true, unit: true },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    }),
    prisma.purchase.findMany({
      include: { product: { select: { name: true, type: true, unit: true } } },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  return (
    <>
      <PageHeader
        title="Приход"
        description="Внесите закупку — остаток и закупочная цена товара обновятся автоматически"
      />

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <Card className="h-fit">
          <CardBody>
            {products.length === 0 ? (
              <p className="text-sm text-brand-text/60">
                Сначала добавьте хотя бы один товар на странице «Товары».
              </p>
            ) : (
              <PurchaseForm products={products} />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex flex-col divide-y divide-white/10 p-0">
            {purchases.length === 0 ? (
              <div className="p-4">
                <EmptyState title="Пока нет закупок" description="Последние поступления появятся здесь." />
              </div>
            ) : (
              purchases.map((purchase) => (
                <div
                  key={purchase.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5"
                >
                  <div>
                    <p className="font-medium">{purchase.product.name}</p>
                    <p className="text-xs text-brand-text/50">
                      {purchase.date.toLocaleDateString("ru-RU")} · {purchase.quantity}{" "}
                      {unitLabel(purchase.product)}.
                    </p>
                  </div>
                  <p className="font-medium">{formatRub(purchase.amount)}</p>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>
    </>
  );
}
