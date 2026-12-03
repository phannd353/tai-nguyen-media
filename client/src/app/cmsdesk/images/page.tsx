'use client';

import { useState, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useImages } from '@/hooks/useImages';
import { ImageUploadZone } from '@/components/cmsdesk/images/ImageUploadZone';
import { ImageGalleryGrid } from '@/components/cmsdesk/images/ImageGalleryGrid';
import { ImageEditModal } from '@/components/cmsdesk/images/ImageEditModal';
import { IMAGE_CATEGORIES, CATEGORY_LABELS } from '@/constants/image.category';
import type { IImage, ImageMetadata } from '@/types/image';
import { toast } from 'sonner';

export default function ImageManagementPage() {
  const {
    images,
    isLoading,
    error,
    uploadImages,
    deleteImage,
    isUploading,
    updateImage,
  } = useImages();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [editingImage, setEditingImage] = useState<IImage | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleFilesSelected = useCallback(
    async (files: File[]) => {
      try {
        await uploadImages(files);
        toast.success(`Đã tải lên ${files.length} hình ảnh`);
      } catch (err) {
        console.error('Lỗi tải ảnh lên:', err);
        const message = err instanceof Error ? err.message : 'Tải ảnh lên thất bại';
        toast.error(message);
      }
    },
    [uploadImages],
  );

  const handleEditImage = useCallback((image: IImage) => {
    setEditingImage(image);
    setIsEditModalOpen(true);
  }, []);

  const handleDeleteImage = useCallback(
    async (publicId: string) => {
      try {
        await deleteImage(publicId);
        toast.success('Đã xóa hình ảnh');
      } catch (err) {
        console.error('Lỗi xóa ảnh:', err);
        toast.error('Không thể xóa hình ảnh');
      }
    },
    [deleteImage],
  );

  const handleSaveMetadata = useCallback(
    async (publicId: string, metadata: Partial<ImageMetadata>) => {
      try {
        await updateImage(publicId, metadata);
        toast.success('Đã lưu thông tin hình ảnh');
      } catch (err) {
        console.error('Lỗi cập nhật thông tin ảnh:', err);
        toast.error('Không thể cập nhật hình ảnh');
      }
    },
    [updateImage],
  );

  return (
    <div className="container space-y-6 py-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Quản lý hình ảnh
          </h1>
          <p className="text-muted-foreground">
            Quản lý và sắp xếp hình ảnh trên Cloudinary
          </p>
        </div>

        <ImageUploadZone
          onFilesSelected={handleFilesSelected}
          isUploading={isUploading}
          error={error}
        />
      </div>

      {/* Filters Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="mb-2 block text-sm font-medium text-foreground">
            Tìm kiếm
          </label>
          <Input
            placeholder="Tìm theo tiêu đề, mô tả hoặc tên tệp..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="w-full sm:w-48">
          <label className="mb-2 block text-sm font-medium text-foreground">
            Danh mục
          </label>
          <Select
            value={categoryFilter}
            onValueChange={(v) => setCategoryFilter(v?.trim() ?? '')}
          >
            <SelectTrigger>
              <SelectValue placeholder="Tất cả danh mục" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value=" ">Tất cả danh mục</SelectItem>
              {IMAGE_CATEGORIES.map((category) => (
                <SelectItem key={category} value={category}>
                  {CATEGORY_LABELS[category]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Image Count */}
      <div className="text-sm text-muted-foreground">
        {!isLoading && (
          <>
            {images.length === 0
              ? 'Chưa có hình ảnh'
              : `${images.length} hình ảnh`}
          </>
        )}
      </div>

      {/* Gallery Grid */}
      <ImageGalleryGrid
        images={images}
        isLoading={isLoading}
        onEdit={handleEditImage}
        onDelete={handleDeleteImage}
        searchQuery={searchQuery}
        categoryFilter={categoryFilter}
      />

      {/* Edit Modal */}
      {isEditModalOpen && (
        <ImageEditModal
          image={editingImage}
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setTimeout(() => setEditingImage(null), 300);
          }}
          onSave={handleSaveMetadata}
        />
      )}
    </div>
  );
}
