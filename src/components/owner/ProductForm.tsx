"use client";

import { useState } from "react";
import { FieldGroup, Input, Select } from "@/components/ui/Field";
import { SaveButton } from "@/components/ui/SaveButton";

type ProductType = "FINISHED_GOOD" | "RAW_MATERIAL";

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
    type?: ProductType;
    salePrice?: number;
    minStock?: number;
    unit?: "KG" | "L" | null;
    yieldPerUnit?: number | null;
  };
  submitLabel?: string;
}) {
  const isEdit = Boolean(initial?.id);
  const [type, setType] = useState<ProductType>(initial?.type ?? "FINISHED_GOOD");
  const isRaw = type === "RAW_MATERIAL";

  return (
    <form action={action} className="flex flex-col gap-4">
      {initial?.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="type" value={type} />

      <FieldGroup label="Тип товара" htmlFor="type-select">
        {isEdit ? (
          <p className="rounded-xl border border-white/15 bg-brand-base/40 px-3.5 py-2.5 text-brand-text/70">
            {isRaw ? "Сырьевой напиток" : "Готовый товар"}
          </p>
        ) : (
          <Select
            id="type-select"
            value={type}
            onChange={(e) => setType(e.target.value as ProductType)}
          >
            <option value="FINISHED_GOOD">Готовый товар</option>
            <option value="RAW_MATERIAL">Сырьевой напиток</option>
          </Select>
        )}
      </FieldGroup>

      <FieldGroup label="Название" htmlFor="name">
        <Input id="name" name="name" defaultValue={initial?.name} required />
      </FieldGroup>

      <FieldGroup
        label="Категория"
        htmlFor="category"
        hint="например: Напитки, Еда, Мороженое"
      >
        <Input id="category" name="category" defaultValue={initial?.category} required />
      </FieldGroup>

      <FieldGroup
        label={isRaw ? "Цена продажи за порцию, ₽" : "Цена продажи, ₽"}
        htmlFor="salePrice"
      >
        <Input
          id="salePrice"
          name="salePrice"
          type="number"
          min={1}
          defaultValue={initial?.salePrice}
          required
        />
      </FieldGroup>

      {isRaw ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldGroup label="Единица измерения" htmlFor="unit">
              {isEdit ? (
                <p className="rounded-xl border border-white/15 bg-brand-base/40 px-3.5 py-2.5 text-brand-text/70">
                  {initial?.unit === "L" ? "л" : "кг"}
                </p>
              ) : (
                <Select id="unit" name="unit" defaultValue={initial?.unit ?? "KG"}>
                  <option value="KG">кг</option>
                  <option value="L">л</option>
                </Select>
              )}
            </FieldGroup>
            <FieldGroup
              label="Выход, порций с единицы"
              htmlFor="yieldPerUnit"
              hint="например: 20 чашек с 1 кг"
            >
              <Input
                id="yieldPerUnit"
                name="yieldPerUnit"
                type="number"
                min={1}
                step={1}
                defaultValue={initial?.yieldPerUnit ?? undefined}
                required
              />
            </FieldGroup>
          </div>
          <FieldGroup
            label="Минимальный остаток сырья"
            htmlFor="minStock"
            hint="в тех же единицах (кг/л) — порог для предупреждения"
          >
            <Input
              id="minStock"
              name="minStock"
              type="number"
              min={0}
              step={0.01}
              defaultValue={initial?.minStock ?? 0}
            />
          </FieldGroup>
        </>
      ) : (
        <FieldGroup label="Минимальный остаток" htmlFor="minStock" hint="порог для предупреждения, шт">
          <Input
            id="minStock"
            name="minStock"
            type="number"
            min={0}
            defaultValue={initial?.minStock ?? 0}
          />
        </FieldGroup>
      )}

      <div className="mt-2 flex justify-end">
        <SaveButton>{submitLabel}</SaveButton>
      </div>
    </form>
  );
}
