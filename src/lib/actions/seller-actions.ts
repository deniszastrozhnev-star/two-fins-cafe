"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/auth";
import { hashPassword } from "@/lib/password";

export async function createSellerAction(formData: FormData) {
  await requireOwner();

  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "SELLER") === "OWNER" ? "OWNER" : "SELLER";

  if (!username || password.length < 4) {
    throw new Error("Укажите логин и пароль не короче 4 символов");
  }

  try {
    await prisma.user.create({
      data: { username, passwordHash: await hashPassword(password), role },
    });
  } catch (e) {
    if (e && typeof e === "object" && "code" in e && e.code === "P2002") {
      throw new Error("Такой логин уже используется");
    }
    throw e;
  }

  revalidatePath("/owner/sellers");
  redirect("/owner/sellers");
}
