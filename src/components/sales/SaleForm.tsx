"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createSaleAction } from "@/lib/actions/sale-actions";
import { formatRub } from "@/lib/money";
import { stockTone } from "@/lib/stock";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";

export type SaleProduct = {
  id: string;
  name: string;
  category: string;
  salePrice: number;
  stock: number;
  minStock: number;
};

export function SaleForm({ products }: { products: SaleProduct[] }) {
  const router = useRouter();
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<
    { type: "success" | "error"; text: string } | null
  >(null);

  const categories = useMemo(() => {
    const map = new Map<string, SaleProduct[]>();
    for (const p of products) {
      const list = map.get(p.category) ?? [];
      list.push(p);
      map.set(p.category, list);
    }
    return [...map.entries()];
  }, [products]);

  const total = useMemo(
    () =>
      products.reduce((sum, p) => sum + (cart[p.id] ?? 0) * p.salePrice, 0),
    [products, cart],
  );

  const itemCount = Object.values(cart).reduce((sum, q) => sum + q, 0);

  function setQuantity(productId: string, quantity: number, maxStock: number) {
    const clamped = Math.max(0, Math.min(quantity, maxStock));
    setCart((prev) => ({ ...prev, [productId]: clamped }));
  }

  function submit() {
    const items = Object.entries(cart)
      .filter(([, quantity]) => quantity > 0)
      .map(([productId, quantity]) => ({ productId, quantity }));

    if (items.length === 0) return;

    setMessage(null);
    startTransition(async () => {
      const result = await createSaleAction(items);
      if (result.error) {
        setMessage({ type: "error", text: result.error });
      } else {
        setMessage({
          type: "success",
          text: `Продажа оформлена на ${formatRub(result.total ?? 0)}`,
        });
        setCart({});
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {message && (
        <p
          className={`rounded-lg px-3 py-2 text-sm ${
            message.type === "success"
              ? "bg-emerald-500/15 text-emerald-300"
              : "bg-red-500/15 text-red-300"
          }`}
        >
          {message.text}
        </p>
      )}

      {categories.length === 0 ? (
        <p className="text-sm text-brand-text/60">Товаров пока нет.</p>
      ) : (
        categories.map(([category, items]) => (
          <Card key={category}>
            <CardBody className="flex flex-col divide-y divide-white/10 p-0">
              <p className="px-4 py-2 text-xs font-medium uppercase tracking-wide text-brand-text/50 sm:px-5">
                {category}
              </p>
              {items.map((product) => {
                const tone = stockTone(product.stock, product.minStock);
                const quantity = cart[product.id] ?? 0;
                return (
                  <div
                    key={product.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5"
                  >
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-xs text-brand-text/50">
                        {formatRub(product.salePrice)}
                        {" · "}
                        {product.stock > 0
                          ? `в наличии: ${product.stock}`
                          : "нет в наличии"}
                        {tone && (
                          <Badge tone={tone} className="ml-2">
                            {tone === "red" ? "нет на складе" : "мало"}
                          </Badge>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={quantity <= 0}
                        onClick={() =>
                          setQuantity(product.id, quantity - 1, product.stock)
                        }
                      >
                        −
                      </Button>
                      <Input
                        aria-label={`Количество: ${product.name}`}
                        type="number"
                        min={0}
                        max={product.stock}
                        value={quantity}
                        onChange={(e) =>
                          setQuantity(product.id, Number(e.target.value), product.stock)
                        }
                        className="w-16 text-center"
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={quantity >= product.stock}
                        onClick={() =>
                          setQuantity(product.id, quantity + 1, product.stock)
                        }
                      >
                        +
                      </Button>
                    </div>
                  </div>
                );
              })}
            </CardBody>
          </Card>
        ))
      )}

      <div className="sticky bottom-4 mt-2">
        <Card className="border-brand-accent/30">
          <CardBody className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-brand-text/60">
                Товаров в корзине: {itemCount}
              </p>
              <p className="text-xl font-bold text-brand-text">{formatRub(total)}</p>
            </div>
            <Button
              type="button"
              size="lg"
              disabled={itemCount === 0 || isPending}
              onClick={submit}
            >
              {isPending ? "Оформляем…" : "Оформить продажу"}
            </Button>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
