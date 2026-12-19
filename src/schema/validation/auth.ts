import { z } from "zod";
import { isValidIndianMobile, normalizeMobile } from "@/lib/phoneUtils";

const mobileSchema = z
  .string()
  .transform(normalizeMobile)
  .refine(isValidIndianMobile, "Enter a valid 10-digit mobile number.");

const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters.")
  .max(30, "Password must be at most 30 characters.");

export const loginSchema = z.object({
  mobile: mobileSchema,
  password: z.string().min(1, "Please enter your password."),
  // Captcha temporarily disabled
  // captcha: z.string().trim().min(1, "Please enter the captcha."),
});

export const registerMobileSchema = z.object({
  mobile: mobileSchema,
});

export const registerProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Please enter your full name.")
      .max(222, "Name is too long."),
    // Address field temporarily removed from registration
    // address: z
    //   .string()
    //   .trim()
    //   .min(5, "Please enter a complete address.")
    //   .max(10000, "Address is too long."),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const forgotPasswordMobileSchema = z.object({
  mobile: mobileSchema,
});

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const completeProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(222, "Name is too long."),
  // Address field temporarily removed from profile
  // address: z
  //   .string()
  //   .trim()
  //   .min(5, "Please enter a complete address.")
  //   .max(10000, "Address is too long."),
});

export const updateProfileSchema = completeProfileSchema;

export const setPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterMobileFormData = z.infer<typeof registerMobileSchema>;
export type RegisterProfileFormData = z.infer<typeof registerProfileSchema>;
export type CompleteProfileFormData = z.infer<typeof completeProfileSchema>;
export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;
export type SetPasswordFormData = z.infer<typeof setPasswordSchema>;
