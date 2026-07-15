import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  SessionPayload,
  signSession,
  verifySession,
} from "@/lib/session";

/**
 * Обёрнуто в React cache(): layout и страница вызывают requireUser()/requireOwner()
 * независимо — без мемоизации это лишний поход в базу на каждую загрузку страницы.
 */
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE_NAME)?.value);
});

export async function setSessionCookie(payload: SessionPayload) {
  const token = await signSession(payload);
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}

/** Требует валидную сессию в Server Component/Action; иначе редиректит на /login. Возвращает пользователя. */
export const requireUser = cache(async () => {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user) {
    redirect("/login");
  }
  return user;
});

/** Требует сессию ВЛАДЕЛЬЦА; продавца редиректит на /seller/sales. Возвращает пользователя. */
export const requireOwner = cache(async () => {
  const user = await requireUser();
  if (user.role !== "OWNER") {
    redirect("/seller/sales");
  }
  return user;
});
