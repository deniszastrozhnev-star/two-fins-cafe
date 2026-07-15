import { requireOwner } from "@/lib/auth";
import { createProductAction } from "@/lib/actions/product-actions";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { ProductForm } from "@/components/owner/ProductForm";

export default async function NewProductPage() {
  await requireOwner();

  return (
    <>
      <PageHeader title="Новый товар" />
      <Card className="max-w-xl">
        <CardBody>
          <ProductForm action={createProductAction} submitLabel="Добавить товар" />
        </CardBody>
      </Card>
    </>
  );
}
