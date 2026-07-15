export type StockTone = "red" | "amber" | null;

export function stockTone(stock: number, minStock: number): StockTone {
  if (stock <= 0) return "red";
  if (stock <= minStock) return "amber";
  return null;
}

export function stockLabel(stock: number, minStock: number): string | null {
  const tone = stockTone(stock, minStock);
  if (tone === "red") return "нет на складе";
  if (tone === "amber") return "мало на складе";
  return null;
}
