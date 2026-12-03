"use server";

import { IPaginatedResponse } from "@/interfaces/response.interface";
import { retryFetcher } from ".";
import {
  CommentCreateDto,
  CommentResponseDto,
  CommentUpdateDto,
} from "@/types/collection";

export async function getComments(
  query?: Record<string, string> | string,
): Promise<IPaginatedResponse<CommentResponseDto>> {
  return retryFetcher<CommentResponseDto[]>(
    `/comments?${new URLSearchParams(query).toString()}`,
    { isPublicRoute: true },
  ) as Promise<IPaginatedResponse<CommentResponseDto>>;
}

export async function getComment(id: string) {
  return retryFetcher<CommentResponseDto>(`/comments/${id}`, {
    method: "GET",
    isPublicRoute: true,
  });
}

export async function createComment(comment: CommentCreateDto) {
  return retryFetcher<IOperationResult>("/comments", {
    method: "POST",
    body: JSON.stringify(comment),
  });
}

export async function updateComment(id: string, comment: CommentUpdateDto) {
  return retryFetcher<IOperationResult>(`/comments/${id}`, {
    method: "PUT",
    body: JSON.stringify(comment),
  });
}

export async function deleteComment(id: string) {
  return retryFetcher<IOperationResult>(`/comments/${id}`, {
    method: "DELETE",
  });
}