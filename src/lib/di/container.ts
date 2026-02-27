import { prisma } from '@/modules/infrastructure/database/prisma-client';

// Repositories
import { PrismaPersonRepository } from '@/modules/infrastructure/repositories/prisma-person-repository';
import { PrismaAccountRepository } from '@/modules/infrastructure/repositories/prisma-account-repository';
import { PrismaCategoryRepository } from '@/modules/infrastructure/repositories/prisma-category-repository';
import { PrismaTransactionRepository } from '@/modules/infrastructure/repositories/prisma-transaction-repository';
import { PrismaSettlementRepository } from '@/modules/infrastructure/repositories/prisma-settlement-repository';

// Domain
import { SettlementEngine } from '@/modules/domain/services/settlement-engine';
import { SimpleSettlementStrategy } from '@/modules/domain/strategies/simple-settlement-strategy';

// Use Cases — Person
import { CreatePersonUseCase } from '@/modules/application/use-cases/person/create-person-use-case';
import { UpdatePersonUseCase } from '@/modules/application/use-cases/person/update-person-use-case';
import { DeletePersonUseCase } from '@/modules/application/use-cases/person/delete-person-use-case';
import { GetPersonsUseCase } from '@/modules/application/use-cases/person/get-persons-use-case';
import { GetPersonByIdUseCase } from '@/modules/application/use-cases/person/get-person-by-id-use-case';

// Use Cases — Account
import { CreateAccountUseCase } from '@/modules/application/use-cases/account/create-account-use-case';
import { UpdateAccountUseCase } from '@/modules/application/use-cases/account/update-account-use-case';
import { DeleteAccountUseCase } from '@/modules/application/use-cases/account/delete-account-use-case';
import { GetAccountsUseCase } from '@/modules/application/use-cases/account/get-accounts-use-case';
import { GetAccountByIdUseCase } from '@/modules/application/use-cases/account/get-account-by-id-use-case';

// Use Cases — Category
import { CreateCategoryUseCase } from '@/modules/application/use-cases/category/create-category-use-case';
import { UpdateCategoryUseCase } from '@/modules/application/use-cases/category/update-category-use-case';
import { DeleteCategoryUseCase } from '@/modules/application/use-cases/category/delete-category-use-case';
import { GetCategoriesUseCase } from '@/modules/application/use-cases/category/get-categories-use-case';

// Use Cases — Transaction
import { CreateTransactionUseCase } from '@/modules/application/use-cases/transaction/create-transaction-use-case';
import { UpdateTransactionUseCase } from '@/modules/application/use-cases/transaction/update-transaction-use-case';
import { DeleteTransactionUseCase } from '@/modules/application/use-cases/transaction/delete-transaction-use-case';
import { GetTransactionsUseCase } from '@/modules/application/use-cases/transaction/get-transactions-use-case';
import { GetTransactionByIdUseCase } from '@/modules/application/use-cases/transaction/get-transaction-by-id-use-case';

// Use Cases — Settlement
import { ConfirmSettlementUseCase } from '@/modules/application/use-cases/settlement/confirm-settlement-use-case';
import { UnconfirmSettlementUseCase } from '@/modules/application/use-cases/settlement/unconfirm-settlement-use-case';
import { GetSettlementsUseCase } from '@/modules/application/use-cases/settlement/get-settlements-use-case';
import { GetUnsettledBalancesUseCase } from '@/modules/application/use-cases/settlement/get-unsettled-balances-use-case';

// Use Cases — Report
import { GetMonthlySpendingUseCase } from '@/modules/application/use-cases/report/get-monthly-spending-use-case';
import { GetCategorySpendingUseCase } from '@/modules/application/use-cases/report/get-category-spending-use-case';
import { GetAccountSpendingUseCase } from '@/modules/application/use-cases/report/get-account-spending-use-case';

/**
 * Dependency Injection Container
 *
 * Manual composition root — no DI framework.
 * Wires infrastructure implementations to domain interfaces.
 *
 * All instances are lazily created and cached (singleton per container).
 */
class Container {
  // ─── Repositories (singletons) ───────────────────────────────

  private _personRepo?: PrismaPersonRepository;
  private _accountRepo?: PrismaAccountRepository;
  private _categoryRepo?: PrismaCategoryRepository;
  private _transactionRepo?: PrismaTransactionRepository;
  private _settlementRepo?: PrismaSettlementRepository;

  get personRepo(): PrismaPersonRepository {
    if (!this._personRepo) {
      this._personRepo = new PrismaPersonRepository(prisma);
    }
    return this._personRepo;
  }

  get accountRepo(): PrismaAccountRepository {
    if (!this._accountRepo) {
      this._accountRepo = new PrismaAccountRepository(prisma);
    }
    return this._accountRepo;
  }

  get categoryRepo(): PrismaCategoryRepository {
    if (!this._categoryRepo) {
      this._categoryRepo = new PrismaCategoryRepository(prisma);
    }
    return this._categoryRepo;
  }

  get transactionRepo(): PrismaTransactionRepository {
    if (!this._transactionRepo) {
      this._transactionRepo = new PrismaTransactionRepository(prisma);
    }
    return this._transactionRepo;
  }

  get settlementRepo(): PrismaSettlementRepository {
    if (!this._settlementRepo) {
      this._settlementRepo = new PrismaSettlementRepository(prisma);
    }
    return this._settlementRepo;
  }

  // ─── Domain Services ─────────────────────────────────────────

  private _settlementEngine?: SettlementEngine;

  get settlementEngine(): SettlementEngine {
    if (!this._settlementEngine) {
      this._settlementEngine = new SettlementEngine(new SimpleSettlementStrategy());
    }
    return this._settlementEngine;
  }

  // ─── Use Cases — Person ───────────────────────────────────────

  get createPerson() {
    return new CreatePersonUseCase(this.personRepo);
  }
  get updatePerson() {
    return new UpdatePersonUseCase(this.personRepo);
  }
  get deletePerson() {
    return new DeletePersonUseCase(this.personRepo);
  }
  get getPersons() {
    return new GetPersonsUseCase(this.personRepo);
  }
  get getPersonById() {
    return new GetPersonByIdUseCase(this.personRepo);
  }

  // ─── Use Cases — Account ──────────────────────────────────────

  get createAccount() {
    return new CreateAccountUseCase(this.accountRepo);
  }
  get updateAccount() {
    return new UpdateAccountUseCase(this.accountRepo);
  }
  get deleteAccount() {
    return new DeleteAccountUseCase(this.accountRepo);
  }
  get getAccounts() {
    return new GetAccountsUseCase(this.accountRepo);
  }
  get getAccountById() {
    return new GetAccountByIdUseCase(this.accountRepo);
  }

  // ─── Use Cases — Category ────────────────────────────────────

  get createCategory() {
    return new CreateCategoryUseCase(this.categoryRepo);
  }
  get updateCategory() {
    return new UpdateCategoryUseCase(this.categoryRepo);
  }
  get deleteCategory() {
    return new DeleteCategoryUseCase(this.categoryRepo);
  }
  get getCategories() {
    return new GetCategoriesUseCase(this.categoryRepo);
  }

  // ─── Use Cases — Transaction ──────────────────────────────────

  get createTransaction() {
    return new CreateTransactionUseCase(
      this.transactionRepo,
      this.settlementRepo,
      this.settlementEngine,
    );
  }
  get updateTransaction() {
    return new UpdateTransactionUseCase(
      this.transactionRepo,
      this.settlementRepo,
      this.settlementEngine,
    );
  }
  get deleteTransaction() {
    return new DeleteTransactionUseCase(this.transactionRepo, this.settlementRepo);
  }
  get getTransactions() {
    return new GetTransactionsUseCase(this.transactionRepo);
  }
  get getTransactionById() {
    return new GetTransactionByIdUseCase(this.transactionRepo);
  }

  // ─── Use Cases — Settlement ───────────────────────────────────

  get confirmSettlement() {
    return new ConfirmSettlementUseCase(this.settlementRepo);
  }
  get unconfirmSettlement() {
    return new UnconfirmSettlementUseCase(this.settlementRepo);
  }
  get getSettlements() {
    return new GetSettlementsUseCase(this.settlementRepo);
  }
  get getUnsettledBalances() {
    return new GetUnsettledBalancesUseCase(this.settlementRepo);
  }

  // ─── Use Cases — Report ───────────────────────────────────────

  get getMonthlySpending() {
    return new GetMonthlySpendingUseCase(this.transactionRepo);
  }
  get getCategorySpending() {
    return new GetCategorySpendingUseCase(this.transactionRepo, this.categoryRepo);
  }
  get getAccountSpending() {
    return new GetAccountSpendingUseCase(this.transactionRepo, this.accountRepo);
  }
}

// Singleton container instance
export const container = new Container();
