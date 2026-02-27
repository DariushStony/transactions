import { prisma } from "@/modules/infrastructure/database/prismaClient";

// Repositories
import { PrismaPersonRepository } from "@/modules/infrastructure/repositories/PrismaPersonRepository";
import { PrismaAccountRepository } from "@/modules/infrastructure/repositories/PrismaAccountRepository";
import { PrismaCategoryRepository } from "@/modules/infrastructure/repositories/PrismaCategoryRepository";
import { PrismaTransactionRepository } from "@/modules/infrastructure/repositories/PrismaTransactionRepository";
import { PrismaSettlementRepository } from "@/modules/infrastructure/repositories/PrismaSettlementRepository";

// Domain
import { SettlementEngine } from "@/modules/domain/services/SettlementEngine";
import { SimpleSettlementStrategy } from "@/modules/domain/strategies/SimpleSettlementStrategy";

// Use Cases — Person
import { CreatePersonUseCase } from "@/modules/application/use-cases/person/CreatePersonUseCase";
import { UpdatePersonUseCase } from "@/modules/application/use-cases/person/UpdatePersonUseCase";
import { DeletePersonUseCase } from "@/modules/application/use-cases/person/DeletePersonUseCase";
import { GetPersonsUseCase } from "@/modules/application/use-cases/person/GetPersonsUseCase";
import { GetPersonByIdUseCase } from "@/modules/application/use-cases/person/GetPersonByIdUseCase";

// Use Cases — Account
import { CreateAccountUseCase } from "@/modules/application/use-cases/account/CreateAccountUseCase";
import { UpdateAccountUseCase } from "@/modules/application/use-cases/account/UpdateAccountUseCase";
import { DeleteAccountUseCase } from "@/modules/application/use-cases/account/DeleteAccountUseCase";
import { GetAccountsUseCase } from "@/modules/application/use-cases/account/GetAccountsUseCase";
import { GetAccountByIdUseCase } from "@/modules/application/use-cases/account/GetAccountByIdUseCase";

// Use Cases — Category
import { CreateCategoryUseCase } from "@/modules/application/use-cases/category/CreateCategoryUseCase";
import { UpdateCategoryUseCase } from "@/modules/application/use-cases/category/UpdateCategoryUseCase";
import { DeleteCategoryUseCase } from "@/modules/application/use-cases/category/DeleteCategoryUseCase";
import { GetCategoriesUseCase } from "@/modules/application/use-cases/category/GetCategoriesUseCase";

// Use Cases — Transaction
import { CreateTransactionUseCase } from "@/modules/application/use-cases/transaction/CreateTransactionUseCase";
import { UpdateTransactionUseCase } from "@/modules/application/use-cases/transaction/UpdateTransactionUseCase";
import { DeleteTransactionUseCase } from "@/modules/application/use-cases/transaction/DeleteTransactionUseCase";
import { GetTransactionsUseCase } from "@/modules/application/use-cases/transaction/GetTransactionsUseCase";
import { GetTransactionByIdUseCase } from "@/modules/application/use-cases/transaction/GetTransactionByIdUseCase";

// Use Cases — Settlement
import { ConfirmSettlementUseCase } from "@/modules/application/use-cases/settlement/ConfirmSettlementUseCase";
import { UnconfirmSettlementUseCase } from "@/modules/application/use-cases/settlement/UnconfirmSettlementUseCase";
import { GetSettlementsUseCase } from "@/modules/application/use-cases/settlement/GetSettlementsUseCase";
import { GetUnsettledBalancesUseCase } from "@/modules/application/use-cases/settlement/GetUnsettledBalancesUseCase";

// Use Cases — Report
import { GetMonthlySpendingUseCase } from "@/modules/application/use-cases/report/GetMonthlySpendingUseCase";
import { GetCategorySpendingUseCase } from "@/modules/application/use-cases/report/GetCategorySpendingUseCase";
import { GetAccountSpendingUseCase } from "@/modules/application/use-cases/report/GetAccountSpendingUseCase";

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
      this._settlementEngine = new SettlementEngine(
        new SimpleSettlementStrategy(),
      );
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
    return new DeleteTransactionUseCase(
      this.transactionRepo,
      this.settlementRepo,
    );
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
    return new GetCategorySpendingUseCase(
      this.transactionRepo,
      this.categoryRepo,
    );
  }
  get getAccountSpending() {
    return new GetAccountSpendingUseCase(
      this.transactionRepo,
      this.accountRepo,
    );
  }
}

// Singleton container instance
export const container = new Container();
