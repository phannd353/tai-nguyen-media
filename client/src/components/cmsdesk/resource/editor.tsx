"use client";

import {
  ExternalLink,
  Image as ImageIcon,
  Loader2 as SpinnerIcon,
  Video as VideoIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { FC, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import slugify from "react-slugify";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  protectedEditorConfig,
  protectedResourceConfig,
} from "@/config/cmsdesk";
import { resourceEditFormSchema } from "@/lib/validation/resource";
import { CategoryResponseDto, ResourceResponseDto } from "@/types/collection";
import { updateResource } from "@/services/resource.service";
import ImageInput from "../ImageInput";

interface EditorProps {
  resource: ResourceResponseDto;
  categories: CategoryResponseDto[];
}

type EditorFormValues = z.infer<typeof resourceEditFormSchema>;

const vndFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

function parseMediaUrls(value: string) {
  return value
    .split(/\r?\n/)
    .map((url) => url.trim())
    .filter(Boolean);
}

function getMediaPreviewType(value: string) {
  const url = new URL(value);
  if (url.hostname === "drive.google.com") return "drive";
  if (/\.(avif|gif|jpe?g|png|svg|webp)$/i.test(url.pathname))
    return "image";
  if (/\.(m4v|mov|mp4|ogv|webm)$/i.test(url.pathname))
    return "video";
  return "link";
}

function getGoogleDrivePreviewUrl(value: string) {
  const url = new URL(value);
  const fileId =
    url.pathname.match(/\/file\/d\/([^/]+)/)?.[1] ??
    url.searchParams.get("id");
  return fileId
    ? `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`
    : value;
}

const Editor: FC<EditorProps> = ({ resource, categories }) => {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isPriceFocused, setIsPriceFocused] = useState(false);

  const form = useForm<EditorFormValues>({
    resolver: zodResolver(resourceEditFormSchema),
    defaultValues: {
      title: resource.title,
      slug: resource.slug,
      price: resource.price,
      thumbnail: resource.thumbnail ?? "",
      media: resource.media.join("\n"),
      description: resource.description ?? "",
      categoryId: resource.category?.id ?? undefined,
    },
    mode: "onChange",
  });
  const mediaUrls = parseMediaUrls(form.watch("media"));

  async function onSubmit(data: EditorFormValues) {
    setIsSaving(true);
    try {
      const response = await updateResource(resource.id, {
        title: data.title,
        slug: data.slug,
        price: data.price,
        thumbnail: data.thumbnail,
        media: parseMediaUrls(data.media),
        description: data.description || undefined,
        categoryId: data.categoryId || null,
      });

      if (response.statusCode < 400) {
        toast.success(protectedResourceConfig.successUpdate);
        router.push("/cmsdesk/resources");
      } else {
        toast.error(
          `${protectedResourceConfig.errorUpdate} ${response.message}`,
        );
      }
    } catch (error) {
      console.error("Error submitting resource:", error);
      toast.error(protectedResourceConfig.errorUpdate);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="grid grid-cols-12 gap-8"
      >
        <Card className="col-span-12">
          <CardHeader>
            <CardTitle>{protectedEditorConfig.generalTitle}</CardTitle>
            <CardDescription>
              {protectedResourceConfig.descriptionUpdate}
            </CardDescription>
          </CardHeader>
          <Separator />
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{protectedEditorConfig.formTitle}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={protectedEditorConfig.placeHolderTitle}
                      {...field}
                      onChange={(event) => {
                        field.onChange(event);
                        form.setValue("slug", slugify(event.target.value), {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Giá (VND)</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={
                        Number.isFinite(field.value)
                          ? isPriceFocused
                            ? String(field.value)
                            : vndFormatter.format(field.value)
                          : ""
                      }
                      onFocus={() => setIsPriceFocused(true)}
                      onBlur={() => {
                        field.onBlur();
                        setIsPriceFocused(false);
                      }}
                      onChange={(event) => {
                        const digits = event.target.value.replace(/\D/g, "");
                        field.onChange(
                          digits.length > 0 ? Number(digits) : Number.NaN,
                        );
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{protectedEditorConfig.slug}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={protectedEditorConfig.placeholderSlug}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card className="col-span-12 lg:col-span-4">
          <CardHeader>
            <CardTitle>{protectedEditorConfig.coverImageTitle}</CardTitle>
            <CardDescription>
              {protectedEditorConfig.coverImageDescription}
            </CardDescription>
          </CardHeader>
          <Separator />
          <CardContent>
            <FormField
              control={form.control}
              name="thumbnail"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <ImageInput
                      label="Chọn ảnh bìa từ thư viện ảnh"
                      name="thumbnail"
                      value={field.value ?? ""}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card className="col-span-12 lg:col-span-4">
          <CardHeader>
            <CardTitle>{protectedEditorConfig.categoryTitle}</CardTitle>
            <CardDescription>
              {protectedEditorConfig.categoryDescription}
            </CardDescription>
          </CardHeader>
          <Separator />
          <CardContent>
            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Select
                      value={field.value ?? "none"}
                      onValueChange={(value) =>
                        field.onChange(value === "none" ? undefined : value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue>
                          {!field.value || field.value === "none"
                            ? "Không có danh mục"
                            : (categories.find(
                                (category) => category.id === field.value,
                              )?.name ??
                              (field.value === resource.category?.id
                                ? resource.category.name
                                : "Chọn danh mục"))}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Không có danh mục</SelectItem>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card className="col-span-12 lg:col-span-4">
          <CardHeader>
            <CardTitle>Mô tả</CardTitle>
            <CardDescription>
              Thêm mô tả ngắn cho tài nguyên này.
            </CardDescription>
          </CardHeader>
          <Separator />
          <CardContent>
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      placeholder="Nhập mô tả tài nguyên"
                      className="min-h-32 resize-y"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card className="col-span-12">
          <CardHeader>
            <CardTitle>Media tài nguyên</CardTitle>
            <CardDescription>
              Quản lý các liên kết media hiển thị cùng tài nguyên.
            </CardDescription>
          </CardHeader>
          <Separator />
          <CardContent>
            <FormField
              control={form.control}
              name="media"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Danh sách liên kết media</FormLabel>
                  <FormControl>
                    <Textarea
                      className="min-h-32 resize-y"
                      placeholder={"https://example.com/video.mp4\nhttps://example.com/file"}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Nhập mỗi liên kết HTTP hoặc HTTPS trên một dòng. Để trống
                    để xóa toàn bộ media.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            {mediaUrls.length > 0 ? (
              <div className="grid gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-3">
                {mediaUrls.map((url, index) => {
                  let previewType: string | null = null;
                  try {
                    previewType = getMediaPreviewType(url);
                  } catch {
                    return null;
                  }

                  return (
                    <div
                      key={`${url}-${index}`}
                      className="min-w-0 overflow-hidden rounded-lg border"
                    >
                      <div className="flex aspect-video items-center justify-center overflow-hidden bg-muted">
                        {previewType === "image" ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={url}
                            alt={`Xem trước media ${index + 1}`}
                            className="h-full w-full object-contain"
                            loading="lazy"
                          />
                        ) : previewType === "video" ? (
                          <video
                            src={url}
                            controls
                            playsInline
                            preload="metadata"
                            className="h-full w-full"
                          />
                        ) : previewType === "drive" ? (
                          <iframe
                            src={getGoogleDrivePreviewUrl(url)}
                            title={`Xem trước media ${index + 1}`}
                            className="h-full w-full border-0"
                            allow="autoplay"
                          />
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <ExternalLink
                              aria-hidden="true"
                              className="size-8"
                            />
                            <span className="text-sm">
                              Không có bản xem trước
                            </span>
                          </div>
                        )}
                      </div>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-3 text-sm text-primary hover:underline"
                      >
                        {previewType === "image" ? (
                          <ImageIcon
                            aria-hidden="true"
                            className="size-4 shrink-0"
                          />
                        ) : previewType === "video" || previewType === "drive" ? (
                          <VideoIcon aria-hidden="true" className="size-4 shrink-0" />
                        ) : (
                          <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
                        )}
                        <span className="truncate">{url}</span>
                      </a>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="pt-4 text-sm text-muted-foreground">
                Bản xem trước media sẽ xuất hiện tại đây sau khi thêm liên kết.
              </p>
            )}
          </CardContent>
        </Card>

        <div className="col-span-12 mb-8 flex items-center justify-end space-x-3">
          <Button type="submit" disabled={isSaving}>
            {isSaving && <SpinnerIcon className="mr-2 h-4 w-4 animate-spin" />}
            {protectedResourceConfig.update}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isSaving}
          >
            {protectedEditorConfig.cancel}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default Editor;
