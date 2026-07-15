"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { setSessionCookie } from "@/lib/auth";

export type ActionState = { error?: string } | undefined;

export async function loginAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Введите логин и пароль" };
  }

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) {
    return { error: "Неверный логин или пароль" };
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    return { error: "Неверный логин или пароль" };
  }

  await setSessionCookie({ userId: user.id, role: user.role });
  redirect(user.role === "OWNER" ? "/owner" : "/seller/sales");
}
