import { z } from "zod";

/**
 * Zod validators for input validation at the presentation boundary.
 * Keeps validation logic separate from business rules (SoC).
 */

// ─── Person ─────────────────────────────────────────────────

export const createPersonSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name cannot exceed 100 characters"),
});

export const updatePersonSchema = z.object({
  id: z.string().uuid("Invalid ID"),
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name cannot exceed 100 characters"),
});

// ─── Account ────────────────────────────────────────────────

export const createAccountSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name cannot exceed 100 characters"),
  cardNumber: z
    .string()
    .min(1, "Card number is required")
    .max(30, "Card number cannot exceed 30 characters"),
  bankName: z
    .string()
    .min(1, "Bank name is required")
    .max(100, "Bank name cannot exceed 100 characters"),
  personIds: z
    .array(z.string().uuid("Invalid person ID"))
    .min(1, "At least one person is required"),
});

export const updateAccountSchema = z.object({
  id: z.string().uuid("Invalid ID"),
  name: z.string().min(1, "Name is required").max(100).optional(),
  cardNumber: z.string().min(1, "Card number is required").max(30).optional(),
  bankName: z.string().min(1, "Bank name is required").max(100).optional(),
  personIds: z
    .array(z.string().uuid())
    .min(1, "At least one person is required")
    .optional(),
});

// ─── Category ───────────────────────────────────────────────

export const createCategorySchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(50, "Name cannot exceed 50 characters"),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Invalid hex color (e.g. #FF5733)"),
  icon: z.string().max(50).nullable().optional(),
});

export const updateCategorySchema = z.object({
  id: z.string().uuid("Invalid ID"),
  name: z.string().min(1).max(50).optional(),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Invalid hex color")
    .optional(),
  icon: z.string().max(50).nullable().optional(),
});

// ─── Transaction ────────────────────────────────────────────

export const createTransactionSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title cannot exceed 200 characters"),
  description: z.string().max(1000).default(""),
  amount: z
    .number()
    .positive("Amount must be positive")
    .finite("Amount must be finite"),
  categoryId: z.string().uuid("Invalid category"),
  actualAccountId: z.string().uuid("Invalid account"),
  intendedAccountId: z.string().uuid("Invalid account").nullable().optional(),
  transactionDate: z.string().min(1, "Transaction date is required"),
});

export const updateTransactionSchema = z.object({
  id: z.string().uuid("Invalid ID"),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  amount: z.number().positive().finite().optional(),
  categoryId: z.string().uuid().optional(),
  actualAccountId: z.string().uuid().optional(),
  intendedAccountId: z.string().uuid().nullable().optional(),
  transactionDate: z.string().optional(),
});
