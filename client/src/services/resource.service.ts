"use server";

import { IPaginatedResponse } from "@/interfaces/response.interface";
import { retryFetcher } from ".";
import {
  ResourceBriefResponseDto,
  ResourceCreateDto,
  ResourceResponseDto,
  ResourceUpdateDto,
} from "@/types/collection";

export async function getResources(
  query?: Record<string, string> | string,
): Promise<IPaginatedResponse<ResourceBriefResponseDto>> {
  return retryFetcher<ResourceBriefResponseDto[]>(
    `/resources?${new URLSearchParams(query).toString()}`,
    { isPublicRoute: true },
  ) as Promise<IPaginatedResponse<ResourceBriefResponseDto>>;
}

export async function getResource(id: string) {
  const response = await retryFetcher<ResourceResponseDto>(`/resources/${id}`, {
    method: "GET",
  });
  return response;
}

export async function createResource(resource: ResourceCreateDto) {
  return retryFetcher<IOperationResult>("/resources", {
    method: "POST",
    body: JSON.stringify(resource),
  });
}

export async function updateResource(id: string, resource: ResourceUpdateDto) {
  return retryFetcher<IOperationResult>(`/resources/${id}`, {
    method: "PUT",
    body: JSON.stringify(resource),
  });
}

export async function deleteResource(id: string) {
  return retryFetcher<IOperationResult>(`/resources/${id}`, {
    method: "DELETE",
  });
}
