"use client";

import { useMemo, useState } from "react";
import { FieldGroup, Input, Select } from "@/components/ui/Field";
import { SaveButton } from "@/components/ui/SaveButton";
import { createPurchaseAction } from "@/lib/actions/purchase-actions";
import { unitLabel } from "@/lib/product";

type ProductOption = {
  id: string;
  name: string;
  category: string;
  type: "RAW_MATERIAL" | "FINISHED_GOOD";
  unit: "KG" | "L" | null;
};

function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

export function PurchaseForm({ products }: { products: ProductOption[] }) {
  const [productId, setProductId] = useState("");
  const selected = useMemo(
    () => products.find((p) => p.id === productId),
    [products, productId],
  );
  const isRaw = selected?.type === "RAW_MATERIAL";

  return (
    <form action={createPurchaseAction} className="flex flex-col gap-4">
      <FieldGroup label="Товар" htmlFor="productId">
        <Select
          id="productId"
          name="productId"
          required
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
        >
          <option value="" disabled>
            Выберите товар
          </option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.category})
            </option>
          ))}
        </Select>
      </FieldGroup>

      <div className="grid gap-4 sm:grid-cols-2">
        <FieldGroup
          label={`Количество${selected ? `, ${unitLabel(selected)}` : ""}`}
          htmlFor="quantity"
        >
          <Input
            id="quantity"
            name="quantity"
            type="number"
            min={isRaw ? 0.01 : 1}
            step={isRaw ? 0.01 : 1}
            required
          />
        </FieldGroup>
        <FieldGroup label="Сумма закупки, ₽" htmlFor="amount" hint="за всю партию целиком">
          <Input id="amount" name="amount" type="number" min={1} required />
        </FieldGroup>
      </div>

      <FieldGroup label="Дата" htmlFor="date">
        <Input id="date" name="date" type="date" defaultValue={todayInputValue()} required />
      </FieldGroup>

      <div className="mt-2 flex justify-end">
        <SaveButton>Внести приход</SaveButton>
      </div>
    </form>
  );
}
