"use client";

import { useMemo, useState } from "react";
import { PackageOpen, Search } from "lucide-react";
import Thumbnail from "@/components/Thumbnail";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CategoryResponseDto,
  ResourceBriefResponseDto,
} from "@/types/collection";
import { Badge } from "@/components/ui/badge";

interface ResourceCatalogProps {
  resources: ResourceBriefResponseDto[];
  categories: CategoryResponseDto[];
}

const vndFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

const categoryColors = [
  {
    badge:
      "border-rose-200 bg-rose-100 text-rose-800 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200",
    selected:
      "border-rose-600 bg-rose-600 text-white hover:bg-rose-700 dark:border-rose-500 dark:bg-rose-500 dark:hover:bg-rose-600",
    idle: "border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200 dark:hover:bg-rose-900",
  },
  {
    badge:
      "border-orange-200 bg-orange-100 text-orange-800 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-200",
    selected:
      "border-orange-600 bg-orange-600 text-white hover:bg-orange-700 dark:border-orange-500 dark:bg-orange-500 dark:hover:bg-orange-600",
    idle: "border-orange-300 bg-orange-50 text-orange-800 hover:bg-orange-100 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-200 dark:hover:bg-orange-900",
  },
  {
    badge:
      "border-amber-200 bg-amber-100 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200",
    selected:
      "border-amber-600 bg-amber-600 text-white hover:bg-amber-700 dark:border-amber-500 dark:bg-amber-500 dark:hover:bg-amber-600",
    idle: "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200 dark:hover:bg-amber-900",
  },
  {
    badge:
      "border-emerald-200 bg-emerald-100 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
    selected:
      "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700 dark:border-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-600",
    idle: "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200 dark:hover:bg-emerald-900",
  },
  {
    badge:
      "border-sky-200 bg-sky-100 text-sky-800 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-200",
    selected:
      "border-sky-600 bg-sky-600 text-white hover:bg-sky-700 dark:border-sky-500 dark:bg-sky-500 dark:hover:bg-sky-600",
    idle: "border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-200 dark:hover:bg-sky-900",
  },
  {
    badge:
      "border-violet-200 bg-violet-100 text-violet-800 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-200",
    selected:
      "border-violet-600 bg-violet-600 text-white hover:bg-violet-700 dark:border-violet-500 dark:bg-violet-500 dark:hover:bg-violet-600",
    idle: "border-violet-300 bg-violet-50 text-violet-800 hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-200 dark:hover:bg-violet-900",
  },
  {
    badge:
      "border-fuchsia-200 bg-fuchsia-100 text-fuchsia-800 dark:border-fuchsia-800 dark:bg-fuchsia-950 dark:text-fuchsia-200",
    selected:
      "border-fuchsia-600 bg-fuchsia-600 text-white hover:bg-fuchsia-700 dark:border-fuchsia-500 dark:bg-fuchsia-500 dark:hover:bg-fuchsia-600",
    idle: "border-fuchsia-300 bg-fuchsia-50 text-fuchsia-800 hover:bg-fuchsia-100 dark:border-fuchsia-800 dark:bg-fuchsia-950 dark:text-fuchsia-200 dark:hover:bg-fuchsia-900",
  },
  {
    badge:
      "border-indigo-200 bg-indigo-100 text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-200",
    selected:
      "border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700 dark:border-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600",
    idle: "border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-200 dark:hover:bg-indigo-900",
  },
];

function getCategoryColors(categoryId: string) {
  let hash = 0;
  for (const character of categoryId) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }
  return categoryColors[hash % categoryColors.length];
}

export default function ResourceCatalog({
  resources,
  categories,
}: ResourceCatalogProps) {
  const [search, setSearch] = useState("");
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [selectedResource, setSelectedResource] =
    useState<ResourceBriefResponseDto | null>(null);

  const filteredResources = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("vi");

    return resources.filter((resource) => {
      const matchesCategory =
        selectedCategoryIds.length === 0 ||
        selectedCategoryIds.includes(resource.categoryId ?? "");
      const searchableText =
        `${resource.title} ${resource.description ?? ""}`.toLocaleLowerCase(
          "vi",
        );

      return matchesCategory && searchableText.includes(normalizedSearch);
    });
  }, [resources, search, selectedCategoryIds]);

  return (
    <section className="space-y-8" aria-labelledby="resource-catalog-title">
      <header className="space-y-3 text-center">
        <h1
          id="resource-catalog-title"
          className="text-3xl font-bold tracking-tight sm:text-4xl"
        >
          Tài nguyên
        </h1>
        <p className="mx-auto max-w-2xl text-muted-foreground">
          Khám phá và tìm tài nguyên phù hợp với nhu cầu của bạn.
        </p>
      </header>

      <div className="mx-auto max-w-3xl">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label="Tìm kiếm tài nguyên"
            className="pl-9"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm kiếm tài nguyên..."
            type="search"
            value={search}
          />
        </div>
        <div
          aria-label="Lọc tài nguyên theo danh mục"
          className="mt-4 flex flex-wrap justify-center gap-2"
          role="group"
        >
          <Button
            aria-pressed={selectedCategoryIds.length === 0}
            onClick={() => setSelectedCategoryIds([])}
            type="button"
            variant={selectedCategoryIds.length === 0 ? "default" : "outline"}
          >
            Tất cả danh mục
          </Button>
          {categories.map((category) => (
            <Button
              key={category.id}
              aria-pressed={selectedCategoryIds.includes(category.id)}
              className={`rounded-full ${
                selectedCategoryIds.includes(category.id)
                  ? getCategoryColors(category.id).selected
                  : getCategoryColors(category.id).idle
              }`}
              onClick={() =>
                setSelectedCategoryIds((selected) =>
                  selected.includes(category.id)
                    ? selected.filter((id) => id !== category.id)
                    : [...selected, category.id],
                )
              }
              type="button"
              variant="outline"
            >
              {category.name}
            </Button>
          ))}
        </div>
      </div>

      {filteredResources.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredResources.map((resource) => (
            <Card
              key={resource.id}
              className="h-full overflow-hidden transition-shadow hover:shadow-lg"
            >
              <div className="overflow-hidden bg-muted">
                {resource.thumbnail ? (
                  <div className="aspect-[2/3] w-full object-contain">
                    <Thumbnail
                      alt={resource.title}
                      className="h-full w-full object-contain"
                      containerClassName="h-full w-full"
                      src={resource.thumbnail}
                      width={100}
                      height={200}
                    />
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <PackageOpen aria-hidden="true" className="size-10" />
                  </div>
                )}
              </div>
              <CardContent className="flex flex-col gap-3 p-5">
                <div className="flex items-center justify-between gap-3">
                  <Badge
                    className={
                      resource.categoryId
                        ? getCategoryColors(resource.categoryId).badge
                        : "border-muted bg-muted text-muted-foreground"
                    }
                  >
                    {resource.category?.name ?? "Chưa phân loại"}
                  </Badge>
                  <span className="shrink-0 font-semibold">
                    {vndFormatter.format(resource.price)}
                  </span>
                </div>
                <CardTitle className="line-clamp-2 text-lg">
                  {resource.title}
                </CardTitle>

                <Button
                  className="mt-auto w-full"
                  onClick={() => setSelectedResource(resource)}
                  type="button"
                >
                  Xem chi tiết
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed py-16 text-center">
          <PackageOpen
            aria-hidden="true"
            className="mx-auto mb-3 size-10 text-muted-foreground"
          />
          <p className="font-medium">Không tìm thấy tài nguyên phù hợp.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Thử thay đổi từ khóa hoặc danh mục tìm kiếm.
          </p>
        </div>
      )}

      <Dialog
        onOpenChange={(open) => {
          if (!open) setSelectedResource(null);
        }}
        open={selectedResource !== null}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          {selectedResource && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedResource.title}</DialogTitle>
                <DialogDescription>
                  <Badge
                    className={
                      selectedResource.categoryId
                        ? getCategoryColors(selectedResource.categoryId).badge
                        : "border-muted bg-muted text-muted-foreground"
                    }
                  >
                    {selectedResource.category?.name ?? "Chưa phân loại"}
                  </Badge>
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="overflow-hidden rounded-lg bg-muted">
                  {selectedResource.thumbnail ? (
                    <div className="aspect-[2/3] w-full object-contain">
                      <Thumbnail
                        alt={selectedResource.title}
                        className="h-full w-full object-cover"
                        containerClassName="h-full w-full"
                        height={600}
                        src={selectedResource.thumbnail}
                        width={800}
                      />
                    </div>
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                      <PackageOpen aria-hidden="true" className="size-12" />
                    </div>
                  )}
                </div>
                <div className="space-y-4">
                  <p className="text-2xl font-bold">
                    {vndFormatter.format(selectedResource.price)}
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                    {selectedResource.description || "Chưa có mô tả."}
                  </p>
                  {selectedResource.creator?.name && (
                    <p className="text-sm">
                      <span className="text-muted-foreground">Người tạo: </span>
                      {selectedResource.creator.name}
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
