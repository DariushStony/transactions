"use server";

import { container } from "@/lib/di/container";
import { SettlementDTO, AccountBalanceDTO } from "@/modules/application/dtos";
import { DomainError } from "@/modules/domain/errors";

type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function confirmSettlement(
  id: string,
): Promise<ActionResult<SettlementDTO>> {
  try {
    const settlement = await container.confirmSettlement.execute(id);
    return { success: true, data: settlement };
  } catch (error) {
    return handleError(error);
  }
}

export async function unconfirmSettlement(
  id: string,
): Promise<ActionResult<SettlementDTO>> {
  try {
    const settlement = await container.unconfirmSettlement.execute(id);
    return { success: true, data: settlement };
  } catch (error) {
    return handleError(error);
  }
}

export async function getSettlements(): Promise<ActionResult<SettlementDTO[]>> {
  try {
    const settlements = await container.getSettlements.execute();
    return { success: true, data: settlements };
  } catch (error) {
    return handleError(error);
  }
}

export async function getUnsettledBalances(): Promise<
  ActionResult<AccountBalanceDTO[]>
> {
  try {
    const balances = await container.getUnsettledBalances.execute();
    return { success: true, data: balances };
  } catch (error) {
    return handleError(error);
  }
}

function handleError(error: unknown): { success: false; error: string } {
  if (error instanceof DomainError) {
    return { success: false, error: error.message };
  }
  console.error("Unexpected error:", error);
  return { success: false, error: "An unexpected error occurred" };
}
