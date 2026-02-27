"use server";

import { container } from "@/lib/di/container";
import { createAccountSchema, updateAccountSchema } from "../validators";
import { AccountDTO } from "@/modules/application/dtos";
import { DomainError } from "@/modules/domain/errors";

type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function createAccount(
  formData: FormData,
): Promise<ActionResult<AccountDTO>> {
  try {
    const raw = {
      name: formData.get("name") as string,
      cardNumber: formData.get("cardNumber") as string,
      bankName: formData.get("bankName") as string,
      personIds: JSON.parse(formData.get("personIds") as string) as string[],
    };
    const parsed = createAccountSchema.parse(raw);
    const account = await container.createAccount.execute(parsed);
    return { success: true, data: account };
  } catch (error) {
    return handleError(error);
  }
}

export async function updateAccount(
  formData: FormData,
): Promise<ActionResult<AccountDTO>> {
  try {
    const raw = {
      id: formData.get("id") as string,
      name: formData.get("name") as string,
      cardNumber: formData.get("cardNumber") as string,
      bankName: formData.get("bankName") as string,
      personIds: JSON.parse(formData.get("personIds") as string) as string[],
    };
    const parsed = updateAccountSchema.parse(raw);
    const account = await container.updateAccount.execute(parsed);
    return { success: true, data: account };
  } catch (error) {
    return handleError(error);
  }
}

export async function deleteAccount(id: string): Promise<ActionResult> {
  try {
    await container.deleteAccount.execute(id);
    return { success: true, data: undefined };
  } catch (error) {
    return handleError(error);
  }
}

export async function getAccounts(): Promise<ActionResult<AccountDTO[]>> {
  try {
    const accounts = await container.getAccounts.execute();
    return { success: true, data: accounts };
  } catch (error) {
    return handleError(error);
  }
}

export async function getAccountById(
  id: string,
): Promise<ActionResult<AccountDTO>> {
  try {
    const account = await container.getAccountById.execute(id);
    return { success: true, data: account };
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
