export const IMAGE_CATEGORIES = [
  'historical',
  'cultural',
  'events',
  'architecture',
  'people',
  'documents',
  'artifacts',
  'landscape',
  'other',
] as const;

export type ImageCategory = (typeof IMAGE_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ImageCategory, string> = {
  historical: 'Lịch sử',
  cultural: 'Văn hóa',
  events: 'Sự kiện',
  architecture: 'Kiến trúc',
  people: 'Con người',
  documents: 'Tài liệu',
  artifacts: 'Hiện vật',
  landscape: 'Phong cảnh',
  other: 'Khác',
};
