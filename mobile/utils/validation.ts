import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const signUpSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().min(1, "Email is required").email("Invalid email format"),
    password: z.string().min(8, "Password must be at least 8 characters").max(128, "Password must be at most 128 characters"),
    confirmPassword: z.string().min(8, "Confirm password is required").max(128, "Password must be at most 128 characters"),
    phoneNumber: z.string().min(10, "Invalid phone number format"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

export const registrationStartSchema = z.object({
  phoneNumber: z.string().regex(/^\+639\d{9}$/, "Invalid phone number format"),
});

export const otpSchema = z.string().regex(/^\d{6}$/, "Enter the six-digit code");

// Raw shape only — no .refine() here, so .omit() / .pick() stay available downstream.
const completeProfileObjectSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().min(1, "Email is required").email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128, "Password must be at most 128 characters"),
  confirmPassword: z.string().min(8, "Confirm password is required").max(128, "Password must be at most 128 characters"),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,30}$/, "Username must be 3-30 letters, numbers, or underscores"),
  barangay: z.string().trim().min(1, "Barangay is required"),
  city: z.string().trim().min(1, "City is required"),
  stateOrProvince: z.string().trim().min(1, "Province is required"),
  zipCode: z.string().regex(/^\d{4}$/, "ZIP code must be 4 digits"),
  lot: z.string().trim().optional(),
  houseNo: z.string().trim().optional(),
  street: z.string().trim().optional(),
  termsAccepted: z.literal(true, "Accept the Terms and Privacy Policy"),
  termsVersion: z.string().min(1, "Terms version is required"),
});

// Refined for the flow that includes password fields.
export const completeProfileSchema = completeProfileObjectSchema.refine(
  (data) => data.password === data.confirmPassword,
  { message: "Passwords must match", path: ["confirmPassword"] },
);

// Omit from the raw (unrefined) shape — no password fields, so no refine needed.
export const completeProfileWithCredentialSchema = completeProfileObjectSchema.omit({
  password: true,
  confirmPassword: true,
});

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email format"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export type SignUpFormData = z.infer<typeof signUpSchema>;

export type RegistrationStartData = z.infer<typeof registrationStartSchema>;

export type CompleteProfileData = z.infer<typeof completeProfileSchema>;

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

/**
 * Normalizes local Philippine phone numbers (e.g. 09171234567 or 9171234567)
 * to standard E.164 notation (+639171234567) as per ADR-0002.
 */
export function normalizePhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");

  if (cleaned.startsWith("63")) {
    return `+${cleaned}`;
  }

  if (cleaned.startsWith("0") && cleaned.length === 11) {
    return `+63${cleaned.slice(1)}`;
  }

  if (cleaned.length === 10) {
    return `+63${cleaned}`;
  }

  return `+${cleaned}`;
}