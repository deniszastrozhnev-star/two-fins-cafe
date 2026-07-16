import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { getReportData } from "@/lib/reports";
import { resolvePeriod, type PeriodKey } from "@/lib/period";
import { formatRub } from "@/lib/money";
import { stockTone, stockLabel } from "@/lib/stock";
import { formatStock, unitLabel } from "@/lib/product";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

const PERIOD_TABS: { key: PeriodKey; label: string }[] = [
  { key: "today", label: "Сегодня" },
  { key: "week", label: "Неделя" },
  { key: "month", label: "Месяц" },
];

function toInputDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; from?: string; to?: string }>;
}) {
  await requireOwner();
  const sp = await searchParams;
  const period = resolvePeriod(sp);
  const report = await getReportData(period);

  return (
    <>
      <PageHeader title="Отчёты" description="Выручка, себестоимость и прибыль за период" />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {PERIOD_TABS.map((tab) => (
          <Link
            key={tab.key}
            href={`/owner/reports?period=${tab.key}`}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              period.key === tab.key
                ? "bg-brand-accent/20 text-brand-accent ring-1 ring-inset ring-brand-accent/30"
                : "bg-white/5 text-brand-text/60 hover:bg-white/10 hover:text-brand-text"
            }`}
          >
            {tab.label}
          </Link>
        ))}
        <form
          action="/owner/reports"
          className="flex flex-wrap items-center gap-2"
        >
          <input type="hidden" name="period" value="custom" />
          <Input type="date" name="from" defaultValue={toInputDate(period.from)} className="w-auto" />
          <span className="text-brand-text/50">—</span>
          <Input type="date" name="to" defaultValue={toInputDate(period.to)} className="w-auto" />
          <Button type="submit" variant="secondary" size="sm">
            Показать
          </Button>
        </form>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardBody>
            <p className="text-xs text-brand-text/50">Выручка</p>
            <p className="mt-1 text-2xl font-bold">{formatRub(report.revenue)}</p>
            <p className="mt-1 text-xs text-brand-text/40">{report.salesCount} продаж</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-brand-text/50">Себестоимость</p>
            <p className="mt-1 text-2xl font-bold">{formatRub(report.cogs)}</p>
          </CardBody>
        </Card>
        <Card className="border-brand-accent/30">
          <CardBody>
            <p className="text-xs text-brand-text/50">Прибыль</p>
            <p className="mt-1 text-2xl font-bold text-brand-accent">
              {formatRub(report.profit)}
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-brand-text/50">Расходы на закупку</p>
            <p className="mt-1 text-2xl font-bold">{formatRub(report.purchaseExpenses)}</p>
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 font-heading text-lg font-bold text-brand-text">
            Топ товаров
          </h2>
          {report.topProducts.length === 0 ? (
            <EmptyState title="Пока нет продаж за этот период" />
          ) : (
            <Card>
              <CardBody className="flex flex-col divide-y divide-white/10 p-0">
                {report.topProducts.map((p, i) => (
                  <div
                    key={p.productId}
                    className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-brand-text/40">{i + 1}</span>
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-brand-text/50">{p.quantity} шт.</p>
                      </div>
                    </div>
                    <p className="font-medium">{formatRub(p.revenue)}</p>
                  </div>
                ))}
              </CardBody>
            </Card>
          )}
        </div>

        <div>
          <h2 className="mb-3 font-heading text-lg font-bold text-brand-text">
            Низкий остаток
          </h2>
          {report.lowStock.length === 0 ? (
            <EmptyState title="Все остатки в норме" />
          ) : (
            <Card>
              <CardBody className="flex flex-col divide-y divide-white/10 p-0">
                {report.lowStock.map((p) => {
                  const tone = stockTone(p.stock, p.minStock);
                  const label = stockLabel(p.stock, p.minStock);
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5"
                    >
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-brand-text/50">{p.category}</p>
                      </div>
                      <Badge tone={tone ?? "neutral"}>
                        {label} · {formatStock(p)}/{p.minStock} {unitLabel(p)}
                      </Badge>
                    </div>
                  );
                })}
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
