"use server";

import { container } from "@/lib/di/container";
import { createPersonSchema, updatePersonSchema } from "../validators";
import { PersonDTO } from "@/modules/application/dtos";
import { DomainError } from "@/modules/domain/errors";

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function createPerson(
  formData: FormData,
): Promise<ActionResult<PersonDTO>> {
  try {
    const raw = { name: formData.get("name") as string };
    const parsed = createPersonSchema.parse(raw);
    const person = await container.createPerson.execute(parsed);
    return { success: true, data: person };
  } catch (error) {
    return handleError(error);
  }
}

export async function updatePerson(
  formData: FormData,
): Promise<ActionResult<PersonDTO>> {
  try {
    const raw = {
      id: formData.get("id") as string,
      name: formData.get("name") as string,
    };
    const parsed = updatePersonSchema.parse(raw);
    const person = await container.updatePerson.execute(parsed);
    return { success: true, data: person };
  } catch (error) {
    return handleError(error);
  }
}

export async function deletePerson(id: string): Promise<ActionResult> {
  try {
    await container.deletePerson.execute(id);
    return { success: true, data: undefined };
  } catch (error) {
    return handleError(error);
  }
}

export async function getPersons(): Promise<ActionResult<PersonDTO[]>> {
  try {
    const persons = await container.getPersons.execute();
    return { success: true, data: persons };
  } catch (error) {
    return handleError(error);
  }
}

export async function getPersonById(
  id: string,
): Promise<ActionResult<PersonDTO>> {
  try {
    const person = await container.getPersonById.execute(id);
    return { success: true, data: person };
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
