/**
 * Data Transfer Objects
 *
 * Plain data structures for crossing layer boundaries.
 * No behavior, no domain logic.
 */

// ─── Person ─────────────────────────────────────────────────
export interface PersonDTO {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePersonDTO {
  name: string;
}

export interface UpdatePersonDTO {
  id: string;
  name: string;
}

// ─── Account ────────────────────────────────────────────────
export interface AccountDTO {
  id: string;
  name: string;
  cardNumber: string;
  bankName: string;
  personIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateAccountDTO {
  name: string;
  cardNumber: string;
  bankName: string;
  personIds: string[];
}

export interface UpdateAccountDTO {
  id: string;
  name?: string;
  cardNumber?: string;
  bankName?: string;
  personIds?: string[];
}

// ─── Category ───────────────────────────────────────────────
export interface CategoryDTO {
  id: string;
  name: string;
  color: string;
  icon: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryDTO {
  name: string;
  color: string;
  icon?: string | null;
}

export interface UpdateCategoryDTO {
  id: string;
  name?: string;
  color?: string;
  icon?: string | null;
}

// ─── Transaction ────────────────────────────────────────────
export interface TransactionDTO {
  id: string;
  title: string;
  description: string;
  amount: number;
  categoryId: string;
  actualAccountId: string;
  intendedAccountId: string | null;
  transactionDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionDTO {
  title: string;
  description: string;
  amount: number;
  categoryId: string;
  actualAccountId: string;
  intendedAccountId?: string | null;
  transactionDate: string;
}

export interface UpdateTransactionDTO {
  id: string;
  title?: string;
  description?: string;
  amount?: number;
  categoryId?: string;
  actualAccountId?: string;
  intendedAccountId?: string | null;
  transactionDate?: string;
}

// ─── Settlement ─────────────────────────────────────────────
export interface SettlementDTO {
  id: string;
  transactionId: string;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  isConfirmed: boolean;
  confirmedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AccountBalanceDTO {
  fromAccountId: string;
  toAccountId: string;
  netAmount: number;
}

// ─── Reports ────────────────────────────────────────────────
export interface MonthlyTotalDTO {
  month: number;
  total: number;
}

export interface CategoryTotalDTO {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  total: number;
}

export interface AccountTotalDTO {
  accountId: string;
  accountName: string;
  total: number;
}
