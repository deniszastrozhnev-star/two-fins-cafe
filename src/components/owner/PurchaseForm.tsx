"use client";

import { FieldGroup, Input, Select } from "@/components/ui/Field";
import { SaveButton } from "@/components/ui/SaveButton";
import { createPurchaseAction } from "@/lib/actions/purchase-actions";

type ProductOption = { id: string; name: string; category: string };

function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

export function PurchaseForm({ products }: { products: ProductOption[] }) {
  return (
    <form action={createPurchaseAction} className="flex flex-col gap-4">
      <FieldGroup label="Товар" htmlFor="productId">
        <Select id="productId" name="productId" required defaultValue="">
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
        <FieldGroup label="Количество" htmlFor="quantity">
          <Input id="quantity" name="quantity" type="number" min={1} required />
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
