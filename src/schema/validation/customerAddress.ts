import { z } from "zod";
import { isValidIndianMobile, normalizeMobile } from "@/lib/phoneUtils";

const mobileSchema = z
  .string()
  .transform(normalizeMobile)
  .refine(isValidIndianMobile, "Enter a valid 10-digit mobile number.");

export const createCustomerAddressSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required.").max(200),
  mobile: mobileSchema,
  house_no: z.string().trim().max(255).optional(),
  office_name: z.string().trim().max(255).optional(),
  landmark: z.string().trim().max(255).optional(),
  address_line_1: z.string().trim().min(3, "Address line 1 is required.").max(1000),
  address_line_2: z.string().trim().max(1000).optional(),
  city: z.string().trim().min(2, "City is required.").max(100),
  state: z.string().trim().min(2, "State is required.").max(100),
  country: z.string().trim().min(2, "Country is required.").max(100),
  pincode: z
    .string()
    .trim()
    .regex(/^\d+$/, "Enter a valid pincode."),
  is_default: z.boolean().default(false),
});

export type CreateCustomerAddressFormData = z.infer<typeof createCustomerAddressSchema>;
