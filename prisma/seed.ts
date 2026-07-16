import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const username = process.env.OWNER_USERNAME ?? "owner";
  const password = process.env.OWNER_INITIAL_PASSWORD ?? "change-me";
  const passwordHash = await hash(password, 12);

  await prisma.user.upsert({
    where: { username },
    update: { role: "OWNER" },
    create: { username, passwordHash, role: "OWNER" },
  });
  console.log(`Владелец "${username}" готов.`);

  const productData = [
    { name: "Вода 0.5л", category: "Напитки", salePrice: 100, costPrice: 40, stock: 40, minStock: 10 },
    { name: "Кола 0.33л", category: "Напитки", salePrice: 150, costPrice: 60, stock: 30, minStock: 10 },
    { name: "Мороженое стаканчик", category: "Мороженое", salePrice: 200, costPrice: 90, stock: 25, minStock: 8 },
    { name: "Чипсы", category: "Снеки", salePrice: 150, costPrice: 70, stock: 20, minStock: 5 },
    { name: "Шаурма", category: "Еда", salePrice: 350, costPrice: 150, stock: 15, minStock: 5 },
  ] as const;

  const rawMaterialData = [
    {
      name: "Кофе американо",
      category: "Напитки",
      salePrice: 180, // ₽ за порцию
      costPrice: 1200, // ₽ за 1 кг зёрен
      unit: "KG",
      yieldPerUnit: 20, // порций с 1 кг
      stock: 2.5,
      minStock: 0.5,
    },
    {
      name: "Кислородный коктейль",
      category: "Напитки",
      salePrice: 150, // ₽ за порцию
      costPrice: 800, // ₽ за 1 л смеси
      unit: "L",
      yieldPerUnit: 10, // порций с 1 л
      stock: 3,
      minStock: 1,
    },
  ] as const;

  for (const p of productData) {
    const existing = await prisma.product.findFirst({ where: { name: p.name } });
    if (!existing) {
      await prisma.product.create({ data: { ...p, type: "FINISHED_GOOD" } });
    }
  }

  for (const p of rawMaterialData) {
    const existing = await prisma.product.findFirst({ where: { name: p.name } });
    if (!existing) {
      await prisma.product.create({ data: { ...p, type: "RAW_MATERIAL" } });
    }
  }

  console.log(`Товаров готово: ${productData.length + rawMaterialData.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
