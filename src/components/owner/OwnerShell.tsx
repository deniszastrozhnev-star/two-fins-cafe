import { NavLink } from "@/components/NavLink";
import { logoutAction } from "@/lib/actions/auth-actions";
import { Button } from "@/components/ui/Button";

const LINKS = [
  { href: "/owner/products", label: "Товары" },
  { href: "/owner/purchases", label: "Приход" },
  { href: "/owner/sales", label: "Продажи" },
  { href: "/owner/reports", label: "Отчёты" },
  { href: "/owner/sellers", label: "Продавцы" },
];

export function OwnerShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-white/10 bg-brand-base/70 backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="font-heading text-lg font-bold text-brand-accent whitespace-nowrap">
              Two Fins Кафе
            </span>
            <span className="hidden sm:inline text-xs text-brand-text/50">
              кабинет владельца
            </span>
          </div>
          <form action={logoutAction}>
            <Button type="submit" variant="ghost" size="sm">
              Выйти
            </Button>
          </form>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6">
          {LINKS.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition"
              activeClassName="-translate-y-px bg-brand-accent/20 text-brand-accent shadow-[0_4px_14px_-4px_rgba(255,107,53,0.55)] ring-1 ring-inset ring-brand-accent/30"
              inactiveClassName="text-brand-text/60 hover:bg-white/5 hover:text-brand-text"
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
