"use server";

import { container } from "@/lib/di/container";
import { createCategorySchema, updateCategorySchema } from "../validators";
import { CategoryDTO } from "@/modules/application/dtos";
import { DomainError } from "@/modules/domain/errors";

type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function createCategory(
  formData: FormData,
): Promise<ActionResult<CategoryDTO>> {
  try {
    const raw = {
      name: formData.get("name") as string,
      color: formData.get("color") as string,
      icon: (formData.get("icon") as string) || null,
    };
    const parsed = createCategorySchema.parse(raw);
    const category = await container.createCategory.execute(parsed);
    return { success: true, data: category };
  } catch (error) {
    return handleError(error);
  }
}

export async function updateCategory(
  formData: FormData,
): Promise<ActionResult<CategoryDTO>> {
  try {
    const raw = {
      id: formData.get("id") as string,
      name: formData.get("name") as string,
      color: formData.get("color") as string,
      icon: (formData.get("icon") as string) || null,
    };
    const parsed = updateCategorySchema.parse(raw);
    const category = await container.updateCategory.execute(parsed);
    return { success: true, data: category };
  } catch (error) {
    return handleError(error);
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    await container.deleteCategory.execute(id);
    return { success: true, data: undefined };
  } catch (error) {
    return handleError(error);
  }
}

export async function getCategories(): Promise<ActionResult<CategoryDTO[]>> {
  try {
    const categories = await container.getCategories.execute();
    return { success: true, data: categories };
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
