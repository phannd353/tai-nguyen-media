"use server";

import { IPaginatedResponse } from "@/interfaces/response.interface";
import { retryFetcher } from ".";
import {
  CategoryCreateDto,
  CategoryResponseDto,
  CategoryUpdateDto,
} from "@/types/collection";

export async function getCategories(
  query?: Record<string, string> | string,
): Promise<IPaginatedResponse<CategoryResponseDto>> {
  return retryFetcher<CategoryResponseDto[]>(
    `/categories?${new URLSearchParams(query).toString()}`,
    { isPublicRoute: true },
  ) as Promise<IPaginatedResponse<CategoryResponseDto>>;
}

export async function getCategory(idOrSlug: string) {
  return retryFetcher<CategoryResponseDto>(`/categories/${idOrSlug}`, {
    method: "GET",
    isPublicRoute: true,
  });
}

export async function createCategory(category: CategoryCreateDto) {
  return retryFetcher<IOperationResult>("/categories", {
    method: "POST",
    body: JSON.stringify(category),
  });
}

export async function updateCategory(
  id: string,
  category: CategoryUpdateDto,
) {
  return retryFetcher<IOperationResult>(`/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(category),
  });
}

export async function deleteCategory(id: string) {
  return retryFetcher<IOperationResult>(`/categories/${id}`, {
    method: "DELETE",
  });
}