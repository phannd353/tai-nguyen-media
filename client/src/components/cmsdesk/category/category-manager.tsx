"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CategoryResponseDto, CategoryCreateDto } from "@/types/collection";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/services/category.service";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import slugify from "react-slugify";

interface CategoryManagerProps {
  initialCategories: CategoryResponseDto[];
}

export default function CategoryManager({
  initialCategories,
}: CategoryManagerProps) {
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function resetForm() {
    setName("");
    setSlug("");
    setEditingId(null);
  }

  async function saveCategory() {
    const payload: CategoryCreateDto = {
      name: name.trim(),
      slug: slug.trim() || slugify(name.trim()),
    };
    if (!payload.name) {
      toast.error("Tên danh mục là bắt buộc");
      return;
    }

    setIsSaving(true);
    try {
      if (editingId) {
        await updateCategory(editingId, payload);
        setCategories((current) =>
          current.map((category) =>
            category.id === editingId ? { ...category, ...payload } : category,
          ),
        );
        toast.success("Đã cập nhật danh mục");
      } else {
        const response = await createCategory(payload);
        setCategories((current) => [
          ...current,
          {
            ...payload,
            id: response.data.id,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ]);
        toast.success("Đã tạo danh mục");
      }
      resetForm();
    } catch {
      toast.error(
        "Không thể lưu danh mục. Tên hoặc đường dẫn có thể đã tồn tại.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function removeCategory(id: string) {
    if (
      !window.confirm(
        "Xóa danh mục này? Các tài nguyên đang sử dụng danh mục sẽ không còn được phân loại.",
      )
    ) {
      return;
    }

    try {
      await deleteCategory(id);
      setCategories((current) =>
        current.filter((category) => category.id !== id),
      );
      if (editingId === id) resetForm();
      toast.success("Đã xóa danh mục");
    } catch {
      toast.error("Không thể xóa danh mục");
    }
  }

  function editCategory(category: CategoryResponseDto) {
    setEditingId(category.id);
    setName(category.name);
    setSlug(category.slug);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border bg-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-semibold">
              {editingId ? "Chỉnh sửa danh mục" : "Danh mục mới"}
            </h2>
            <p className="text-sm text-muted-foreground">
              Đặt tên và đường dẫn danh mục ngắn gọn, nhất quán.
            </p>
          </div>
          {editingId && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={resetForm}
            >
              <X />
              <span className="sr-only">Hủy chỉnh sửa</span>
            </Button>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Tên danh mục"
            aria-label="Tên danh mục"
          />
          <Input
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            placeholder="duong-dan-danh-muc"
            aria-label="Đường dẫn danh mục"
          />
          <Button type="button" onClick={saveCategory} disabled={isSaving}>
            {editingId ? <Pencil /> : <Plus />}
            {editingId ? "Cập nhật" : "Thêm"}
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border">
        <div className="grid grid-cols-[1fr_1fr_auto] gap-4 border-b bg-muted/40 px-4 py-3 text-sm font-medium">
          <span>Tên</span>
          <span>Đường dẫn</span>
          <span className="sr-only">Thao tác</span>
        </div>
        {categories.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">
            Chưa có danh mục nào.
          </p>
        ) : (
          categories.map((category) => (
            <div
              key={category.id}
              className="grid grid-cols-[1fr_1fr_auto] items-center gap-4 border-b px-4 py-3 last:border-b-0"
            >
              <span className="truncate text-sm font-medium">
                {category.name}
              </span>
              <span className="truncate text-sm text-muted-foreground">
                {category.slug}
              </span>
              <div className="flex gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => editCategory(category)}
                  aria-label={`Chỉnh sửa ${category.name}`}
                >
                  <Pencil />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => removeCategory(category.id)}
                  aria-label={`Xóa ${category.name}`}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
