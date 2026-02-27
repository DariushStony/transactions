import { type Account } from '../entities/account';

/**
 * IAccountRepository
 *
 * Contract for Account persistence.
 * Defined in Domain layer — implemented in Infrastructure.
 */
export interface IAccountRepository {
  findById(id: string): Promise<Account | null>;
  findAll(): Promise<Account[]>;
  findByPersonId(personId: string): Promise<Account[]>;
  create(account: Account, personIds: string[]): Promise<void>;
  update(account: Account, personIds?: string[]): Promise<void>;
  delete(id: string): Promise<void>;
  getPersonIds(accountId: string): Promise<string[]>;
}
