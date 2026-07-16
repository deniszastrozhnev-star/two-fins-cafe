import type { Product } from "@prisma/client";

export const RAW_UNIT_LABELS: Record<"KG" | "L", string> = {
  KG: "кг",
  L: "л",
};

/** Себестоимость одной порции/штуки в рублях, округлённая до целого. */
export function costPerPortion(product: Pick<Product, "type" | "costPrice" | "yieldPerUnit">): number {
  if (product.type === "RAW_MATERIAL" && product.yieldPerUnit) {
    return Math.round(product.costPrice / product.yieldPerUnit);
  }
  return product.costPrice;
}

/** Сколько сырья (в кг/л) расходуется на продажу заданного числа порций. */
export function rawConsumption(
  product: Pick<Product, "type" | "yieldPerUnit">,
  quantity: number,
): number {
  if (product.type === "RAW_MATERIAL" && product.yieldPerUnit) {
    return quantity / product.yieldPerUnit;
  }
  return quantity;
}

/** Сколько порций можно продать при текущем остатке (для сырья — с учётом выхода). */
export function availablePortions(product: Pick<Product, "type" | "yieldPerUnit" | "stock">): number {
  if (product.type === "RAW_MATERIAL" && product.yieldPerUnit) {
    return Math.floor(product.stock * product.yieldPerUnit);
  }
  return Math.floor(product.stock);
}

/** Порог предупреждения в порциях (для сырья — с учётом выхода), для сравнения с availablePortions. */
export function minPortions(product: Pick<Product, "type" | "minStock" | "yieldPerUnit">): number {
  if (product.type === "RAW_MATERIAL" && product.yieldPerUnit) {
    return Math.floor(product.minStock * product.yieldPerUnit);
  }
  return Math.floor(product.minStock);
}

export function unitLabel(product: Pick<Product, "type" | "unit">): string {
  if (product.type === "RAW_MATERIAL" && product.unit) {
    return RAW_UNIT_LABELS[product.unit];
  }
  return "шт";
}

export function formatStock(product: Pick<Product, "type" | "unit" | "stock">): string {
  if (product.type === "RAW_MATERIAL") {
    return `${product.stock.toLocaleString("ru-RU", { maximumFractionDigits: 2 })} ${unitLabel(product)}`;
  }
  return `${product.stock.toLocaleString("ru-RU")} шт`;
}
