import z from "zod";

export const resourceEditFormSchema = z.object({
  title: z
    .string()
    .min(1, { message: "Title is required." })
    .max(255, { message: "Title must not be longer than 255 characters." }),
  slug: z
    .string()
    .min(1, { message: "Slug is required." })
    .max(255, { message: "Slug must not be longer than 255 characters." }),
  price: z.number().finite().min(0, { message: "Price cannot be negative." }),
  categoryId: z.string().optional(),
  thumbnail: z.string().optional(),
  media: z.string().refine(
    (value) =>
      value
        .split(/\r?\n/)
        .map((url) => url.trim())
        .filter(Boolean)
        .every((url) => {
          try {
            const parsedUrl = new URL(url);
            return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
          } catch {
            return false;
          }
        }),
    { message: "Mỗi dòng phải là một liên kết HTTP hoặc HTTPS hợp lệ." },
  ),
  description: z.string().optional(),
});
