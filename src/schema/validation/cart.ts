import { z } from "zod";

export const upsertCartItemSchema = z.object({
  product_id: z.string().uuid("Invalid product."),
  quantity: z.number().int().min(0, "Quantity cannot be negative."),
});

export type UpsertCartItemFormData = z.infer<typeof upsertCartItemSchema>;
