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
  description: z.string().optional(),
});
