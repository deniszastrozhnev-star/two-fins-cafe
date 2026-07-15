import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SellerForm } from "@/components/owner/SellerForm";

export default async function SellersPage() {
  await requireOwner();

  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { username: "asc" }],
  });

  return (
    <>
      <PageHeader title="Продавцы" description="Аккаунты для входа в кабинет" />

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <Card className="h-fit">
          <CardBody>
            <SellerForm />
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex flex-col divide-y divide-white/10 p-0">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5"
              >
                <p className="font-medium">{user.username}</p>
                <Badge tone={user.role === "OWNER" ? "violet" : "cyan"}>
                  {user.role === "OWNER" ? "владелец" : "продавец"}
                </Badge>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
    </>
  );
}
