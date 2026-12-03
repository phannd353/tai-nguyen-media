import CategoryManager from "@/components/cmsdesk/category/category-manager";
import { getCategories } from "@/services/category.service";
import { Metadata } from "next";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Danh mục",
  description: "Quản lý danh mục tài nguyên",
};

export default async function CategoriesPage() {
  const response = await getCategories({ limit: "100" });

  return (
    <div className="container space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-lg font-medium">Danh mục</h1>
        <p className="py-2 text-sm text-muted-foreground">
          Tạo và sắp xếp danh mục cho các tài nguyên.
        </p>
      </div>
      <CategoryManager initialCategories={response.data} />
    </div>
  );
}
