"use server";

import { container } from "@/lib/di/container";
import {
  createTransactionSchema,
  updateTransactionSchema,
} from "../validators";
import { TransactionDTO } from "@/modules/application/dtos";
import { DomainError } from "@/modules/domain/errors";

type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function createTransaction(
  formData: FormData,
): Promise<ActionResult<TransactionDTO>> {
  try {
    const raw = {
      title: formData.get("title") as string,
      description: (formData.get("description") as string) || "",
      amount: Number(formData.get("amount")),
      categoryId: formData.get("categoryId") as string,
      actualAccountId: formData.get("actualAccountId") as string,
      intendedAccountId: (formData.get("intendedAccountId") as string) || null,
      transactionDate: formData.get("transactionDate") as string,
    };
    const parsed = createTransactionSchema.parse(raw);
    const transaction = await container.createTransaction.execute(parsed);
    return { success: true, data: transaction };
  } catch (error) {
    return handleError(error);
  }
}

export async function updateTransaction(
  formData: FormData,
): Promise<ActionResult<TransactionDTO>> {
  try {
    const raw = {
      id: formData.get("id") as string,
      title: formData.get("title") as string,
      description: (formData.get("description") as string) || "",
      amount: Number(formData.get("amount")),
      categoryId: formData.get("categoryId") as string,
      actualAccountId: formData.get("actualAccountId") as string,
      intendedAccountId: (formData.get("intendedAccountId") as string) || null,
      transactionDate: formData.get("transactionDate") as string,
    };
    const parsed = updateTransactionSchema.parse(raw);
    const transaction = await container.updateTransaction.execute(parsed);
    return { success: true, data: transaction };
  } catch (error) {
    return handleError(error);
  }
}

export async function deleteTransaction(id: string): Promise<ActionResult> {
  try {
    await container.deleteTransaction.execute(id);
    return { success: true, data: undefined };
  } catch (error) {
    return handleError(error);
  }
}

export async function getTransactions(): Promise<
  ActionResult<TransactionDTO[]>
> {
  try {
    const transactions = await container.getTransactions.execute();
    return { success: true, data: transactions };
  } catch (error) {
    return handleError(error);
  }
}

export async function getTransactionById(
  id: string,
): Promise<ActionResult<TransactionDTO>> {
  try {
    const transaction = await container.getTransactionById.execute(id);
    return { success: true, data: transaction };
  } catch (error) {
    return handleError(error);
  }
}

function handleError(error: unknown): { success: false; error: string } {
  if (error instanceof DomainError) {
    return { success: false, error: error.message };
  }
  if (error instanceof Error && error.name === "ZodError") {
    const zodError = error as Error & { issues?: { message: string }[] };
    const message =
      zodError.issues?.map((i) => i.message).join(", ") ?? "Validation failed";
    return { success: false, error: message };
  }
  console.error("Unexpected error:", error);
  return { success: false, error: "An unexpected error occurred" };
}
