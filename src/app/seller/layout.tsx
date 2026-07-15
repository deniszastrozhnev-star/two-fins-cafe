import { SellerShell } from "@/components/seller/SellerShell";
import { requireUser } from "@/lib/auth";

export default async function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser();
  return <SellerShell>{children}</SellerShell>;
}
