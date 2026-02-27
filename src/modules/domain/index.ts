// Domain Layer — Public API
// This module contains ZERO framework dependencies.

export { Person, Account, Category, Transaction, Settlement } from './entities';
export { UniqueId, Money, DateRange } from './value-objects';
export type {
  IPersonRepository,
  IAccountRepository,
  ICategoryRepository,
  ITransactionRepository,
  ISettlementRepository,
  AccountBalance,
} from './repositories';
export { SettlementEngine, BalanceCalculator } from './services';
export type { SettlementAction } from './services';
export type { ISettlementStrategy } from './strategies';
export { SimpleSettlementStrategy } from './strategies';
export {
  DomainError,
  EntityNotFoundError,
  DuplicateEntityError,
  InvalidOperationError,
  ValidationError,
} from './errors';
