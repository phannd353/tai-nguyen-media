"use client";

import { Loader2 as SpinnerIcon } from "lucide-react";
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
import Thumbnail from "@/components/Thumbnail";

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

function isGoogleDriveUrl(value?: string) {
  if (!value) return false;
  try {
    const hostname = new URL(value).hostname;
    return (
      hostname === "drive.google.com" ||
      hostname.endsWith(".googleusercontent.com")
    );
  } catch {
    return false;
  }
}

const Editor: FC<EditorProps> = ({ resource, categories }) => {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isPriceFocused, setIsPriceFocused] = useState(false);
  const [thumbnailMode, setThumbnailMode] = useState<"library" | "drive">(
    isGoogleDriveUrl(resource.thumbnail) ? "drive" : "library",
  );

  const form = useForm<EditorFormValues>({
    resolver: zodResolver(resourceEditFormSchema),
    defaultValues: {
      title: resource.title,
      slug: resource.slug,
      price: resource.price,
      thumbnail: resource.thumbnail ?? "",
      description: resource.description ?? "",
      categoryId: resource.category?.id ?? undefined,
    },
    mode: "onChange",
  });

  async function onSubmit(data: EditorFormValues) {
    setIsSaving(true);
    try {
      const response = await updateResource(resource.id, {
        title: data.title,
        slug: data.slug,
        price: data.price,
        thumbnail: data.thumbnail,
        description: data.description || undefined,
        categoryId: data.categoryId || null,
      });

      if (response.statusCode < 400) {
        toast.success(protectedResourceConfig.successUpdate);
        router.push("/cmsdesk/resources?search=refresh");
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
                  <div className="mb-4 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant={
                        thumbnailMode === "library" ? "default" : "outline"
                      }
                      onClick={() => {
                        if (thumbnailMode !== "library") {
                          form.setValue("thumbnail", "", { shouldDirty: true });
                        }
                        setThumbnailMode("library");
                      }}
                    >
                      Chọn ảnh
                    </Button>
                    <Button
                      type="button"
                      variant={
                        thumbnailMode === "drive" ? "default" : "outline"
                      }
                      onClick={() => {
                        if (thumbnailMode !== "drive") {
                          form.setValue("thumbnail", "", { shouldDirty: true });
                        }
                        setThumbnailMode("drive");
                      }}
                    >
                      Liên kết Google Drive
                    </Button>
                  </div>
                  {thumbnailMode === "library" ? (
                    <FormControl>
                      <ImageInput
                        label="Tải ảnh tài nguyên lên"
                        name="thumbnail"
                        value={field.value ?? ""}
                        onChange={field.onChange}
                      />
                    </FormControl>
                  ) : (
                    <>
                      <FormControl>
                        <Input
                          type="url"
                          placeholder="https://drive.google.com/file/d/..."
                          {...field}
                          value={field.value ?? ""}
                        />
                      </FormControl>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Đảm bảo tệp Google Drive được chia sẻ công khai bằng
                        liên kết.
                      </p>
                      {field.value && (
                        <Thumbnail
                          src={field.value}
                          alt=""
                          className="aspect-square"
                        />
                      )}
                    </>
                  )}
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
