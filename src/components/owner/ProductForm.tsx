"use client";

import { FieldGroup, Input } from "@/components/ui/Field";
import { SaveButton } from "@/components/ui/SaveButton";

export function ProductForm({
  action,
  initial,
  submitLabel = "Сохранить",
}: {
  action: (formData: FormData) => void;
  initial?: {
    id?: string;
    name?: string;
    category?: string;
    salePrice?: number;
    minStock?: number;
  };
  submitLabel?: string;
}) {
  return (
    <form action={action} className="flex flex-col gap-4">
      {initial?.id && <input type="hidden" name="id" value={initial.id} />}

      <FieldGroup label="Название" htmlFor="name">
        <Input id="name" name="name" defaultValue={initial?.name} required />
      </FieldGroup>

      <FieldGroup label="Категория" htmlFor="category" hint="например: Напитки, Еда, Мороженое">
        <Input
          id="category"
          name="category"
          defaultValue={initial?.category}
          required
        />
      </FieldGroup>

      <div className="grid gap-4 sm:grid-cols-2">
        <FieldGroup label="Цена продажи, ₽" htmlFor="salePrice">
          <Input
            id="salePrice"
            name="salePrice"
            type="number"
            min={1}
            defaultValue={initial?.salePrice}
            required
          />
        </FieldGroup>
        <FieldGroup
          label="Минимальный остаток"
          htmlFor="minStock"
          hint="порог для предупреждения"
        >
          <Input
            id="minStock"
            name="minStock"
            type="number"
            min={0}
            defaultValue={initial?.minStock ?? 0}
          />
        </FieldGroup>
      </div>

      <div className="mt-2 flex justify-end">
        <SaveButton>{submitLabel}</SaveButton>
      </div>
    </form>
  );
}
