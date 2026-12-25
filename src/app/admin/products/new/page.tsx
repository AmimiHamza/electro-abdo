import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/ProductForm";
import { ProductHeader } from "./ProductHeader";

// Read live data on every request instead of freezing it at build time
export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await prisma.category
    .findMany({ orderBy: { order: "asc" }, select: { id: true, name_fr: true } })
    .catch(() => []);

  return (
    <div>
      <ProductHeader titleKey="new_product" />
      <div className="admin-card">
        <ProductForm categories={categories} mode="create" />
      </div>
    </div>
  );
}
