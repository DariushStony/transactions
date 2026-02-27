'use server';

import { container } from '@/lib/di/container';
import {
  type MonthlyTotalDTO,
  type CategoryTotalDTO,
  type AccountTotalDTO,
} from '@/modules/application/dtos';

type ActionResult<T = void> = { success: true; data: T } | { success: false; error: string };

export async function getMonthlySpending(year: number): Promise<ActionResult<MonthlyTotalDTO[]>> {
  try {
    const data = await container.getMonthlySpending.execute(year);
    return { success: true, data };
  } catch (error) {
    console.error('Unexpected error:', error);
    return { success: false, error: 'An unexpected error occurred' };
  }
}

export async function getCategorySpending(
  year: number,
  month: number,
): Promise<ActionResult<CategoryTotalDTO[]>> {
  try {
    const data = await container.getCategorySpending.execute(year, month);
    return { success: true, data };
  } catch (error) {
    console.error('Unexpected error:', error);
    return { success: false, error: 'An unexpected error occurred' };
  }
}

export async function getAccountSpending(
  year: number,
  month: number,
): Promise<ActionResult<AccountTotalDTO[]>> {
  try {
    const data = await container.getAccountSpending.execute(year, month);
    return { success: true, data };
  } catch (error) {
    console.error('Unexpected error:', error);
    return { success: false, error: 'An unexpected error occurred' };
  }
}
