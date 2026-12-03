'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { IMAGE_CATEGORIES, CATEGORY_LABELS } from '@/constants/image.category';
import type { IImage } from '@/types/image';
import type { ImageMetadata } from '@/types/image';

const imageMetadataSchema = z.object({
  category: z.enum(IMAGE_CATEGORIES),
  alt: z.string().max(200, 'Văn bản thay thế không được vượt quá 200 ký tự'),
  caption: z.string().max(500, 'Chú thích không được vượt quá 500 ký tự'),
});

type ImageMetadataFormData = z.infer<typeof imageMetadataSchema>;

interface ImageEditModalProps {
  image: IImage | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (publicId: string, metadata: Partial<ImageMetadata>) => void;
}

export function ImageEditModal({
  image,
  isOpen,
  onClose,
  onSave,
}: ImageEditModalProps) {
  const [isSaving, setIsSaving] = useState(false);

  const form = useForm<ImageMetadataFormData>({
    resolver: zodResolver(imageMetadataSchema),
    defaultValues: {
      category: image?.metadata?.category || IMAGE_CATEGORIES[8],
      alt: image?.metadata?.alt || '',
      caption: image?.metadata?.caption || '',
    },
  });

  const onSubmit = async (data: ImageMetadataFormData) => {
    if (!image) return;

    setIsSaving(true);
    try {
      onSave(image.public_id, data);
      onClose();
    } catch (error) {
      console.error('Failed to save metadata:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Chỉnh sửa thông tin hình ảnh</DialogTitle>
          <DialogDescription>
            Cập nhật tiêu đề, mô tả, danh mục, văn bản thay thế và chú thích
            cho hình ảnh này.
          </DialogDescription>
        </DialogHeader>

        {image && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Caption */}
              <FormField
                control={form.control}
                name="caption"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Chú thích</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Nhập chú thích hiển thị cùng hình ảnh"
                        {...field}
                        rows={2}
                      />
                    </FormControl>
                    <FormDescription>
                      Chú thích sẽ hiển thị bên dưới hình ảnh trong thư viện
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Alt Text */}
              <FormField
                control={form.control}
                name="alt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Văn bản thay thế</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Mô tả hình ảnh dành cho khả năng truy cập"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Dùng cho SEO và hỗ trợ khả năng truy cập
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Category */}
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Danh mục</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {IMAGE_CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {CATEGORY_LABELS[category]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isSaving}
                >
                  Hủy
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
