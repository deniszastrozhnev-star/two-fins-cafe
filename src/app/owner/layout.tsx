import { OwnerShell } from "@/components/owner/OwnerShell";
import { requireOwner } from "@/lib/auth";

export default async function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireOwner();
  return <OwnerShell>{children}</OwnerShell>;
}
