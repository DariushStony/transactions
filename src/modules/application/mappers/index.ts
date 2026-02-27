import { Person } from "@/modules/domain/entities/Person";
import { Account } from "@/modules/domain/entities/Account";
import { Category } from "@/modules/domain/entities/Category";
import { Transaction } from "@/modules/domain/entities/Transaction";
import { Settlement } from "@/modules/domain/entities/Settlement";
import {
  PersonDTO,
  AccountDTO,
  CategoryDTO,
  TransactionDTO,
  SettlementDTO,
} from "../dtos";

/**
 * Mappers
 *
 * Translate between domain entities and DTOs.
 * Single Responsibility: mapping logic lives here, not in entities or use cases.
 */

export class PersonMapper {
  static toDTO(person: Person): PersonDTO {
    return {
      id: person.id.value,
      name: person.name,
      createdAt: person.createdAt.toISOString(),
      updatedAt: person.updatedAt.toISOString(),
    };
  }
}

export class AccountMapper {
  static toDTO(account: Account, personIds: string[] = []): AccountDTO {
    return {
      id: account.id.value,
      name: account.name,
      cardNumber: account.cardNumber,
      bankName: account.bankName,
      personIds,
      createdAt: account.createdAt.toISOString(),
      updatedAt: account.updatedAt.toISOString(),
    };
  }
}

export class CategoryMapper {
  static toDTO(category: Category): CategoryDTO {
    return {
      id: category.id.value,
      name: category.name,
      color: category.color,
      icon: category.icon,
      createdAt: category.createdAt.toISOString(),
      updatedAt: category.updatedAt.toISOString(),
    };
  }
}

export class TransactionMapper {
  static toDTO(transaction: Transaction): TransactionDTO {
    return {
      id: transaction.id.value,
      title: transaction.title,
      description: transaction.description,
      amount: transaction.amount.amount,
      categoryId: transaction.categoryId.value,
      actualAccountId: transaction.actualAccountId.value,
      intendedAccountId: transaction.intendedAccountId?.value ?? null,
      transactionDate: transaction.transactionDate.toISOString(),
      createdAt: transaction.createdAt.toISOString(),
      updatedAt: transaction.updatedAt.toISOString(),
    };
  }
}

export class SettlementMapper {
  static toDTO(settlement: Settlement): SettlementDTO {
    return {
      id: settlement.id.value,
      transactionId: settlement.transactionId.value,
      fromAccountId: settlement.fromAccountId.value,
      toAccountId: settlement.toAccountId.value,
      amount: settlement.amount.amount,
      isConfirmed: settlement.isConfirmed,
      confirmedAt: settlement.confirmedAt?.toISOString() ?? null,
      createdAt: settlement.createdAt.toISOString(),
      updatedAt: settlement.updatedAt.toISOString(),
    };
  }
}
