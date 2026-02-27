import { PageHeader } from "@/components/layout/PageHeader";
import { CategoryList } from "./CategoryList";
import { container } from "@/lib/di/container";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await container.getCategories.execute();

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Manage transaction categories"
      />
      <CategoryList initialCategories={categories} />
    </div>
  );
}
