import { components } from "@shared/interfaces/tnmeida-api-documentation";

export type UserBriefResponseDto =
  components["schemas"]["UserBriefResponseDto"];

export type ResourceResponseDto =
  components["schemas"]["ResourceDetailResponseDto"];
export type ResourceBriefResponseDto =
  components["schemas"]["ResourceBriefResponseDto"];
export type ResourceCreateDto = components["schemas"]["ResourceBaseCreateDto"];
export type ResourceUpdateDto = components["schemas"]["ResourceBaseUpdateDto"];

export type CategoryResponseDto = components["schemas"]["CategoryResponseDto"];
export type CategoryCreateDto = components["schemas"]["CategoryCreateDto"];
export type CategoryUpdateDto = components["schemas"]["CategoryUpdateDto"];

export type CommentResponseDto = components["schemas"]["CommentResponseDto"];

export type CommentCreateDto = components["schemas"]["CommentCreateDto"];
export type CommentUpdateDto = components["schemas"]["CommentUpdateDto"];
