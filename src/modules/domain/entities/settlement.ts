import { UniqueId } from '../value-objects/unique-id';
import { Money } from '../value-objects/money';

/**
 * Settlement Entity
 *
 * Represents a financial obligation arising from a mismatched transaction.
 *
 * Direction:
 *   fromAccount (debtor / intendedAccount) owes toAccount (creditor / actualAccount).
 *
 * Lifecycle:
 *   Created automatically by SettlementEngine.
 *   Can be confirmed (marked as paid/resolved).
 */
export class Settlement {
  private readonly _id: UniqueId;
  private readonly _transactionId: UniqueId;
  private readonly _fromAccountId: UniqueId;
  private readonly _toAccountId: UniqueId;
  private _amount: Money;
  private _isConfirmed: boolean;
  private _confirmedAt: Date | null;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(
    id: UniqueId,
    transactionId: UniqueId,
    fromAccountId: UniqueId,
    toAccountId: UniqueId,
    amount: Money,
    isConfirmed: boolean,
    confirmedAt: Date | null,
    createdAt: Date,
    updatedAt: Date,
  ) {
    this._id = id;
    this._transactionId = transactionId;
    this._fromAccountId = fromAccountId;
    this._toAccountId = toAccountId;
    this._amount = amount;
    this._isConfirmed = isConfirmed;
    this._confirmedAt = confirmedAt;
    this._createdAt = createdAt;
    this._updatedAt = updatedAt;
  }

  static create(props: {
    transactionId: string;
    fromAccountId: string;
    toAccountId: string;
    amount: number;
    id?: string;
  }): Settlement {
    if (props.fromAccountId === props.toAccountId) {
      throw new Error('Settlement fromAccount and toAccount must be different');
    }
    if (props.amount <= 0) {
      throw new Error('Settlement amount must be positive');
    }
    const now = new Date();
    return new Settlement(
      UniqueId.create(props.id),
      UniqueId.create(props.transactionId),
      UniqueId.create(props.fromAccountId),
      UniqueId.create(props.toAccountId),
      Money.create(props.amount),
      false,
      null,
      now,
      now,
    );
  }

  static reconstitute(props: {
    id: string;
    transactionId: string;
    fromAccountId: string;
    toAccountId: string;
    amount: number;
    isConfirmed: boolean;
    confirmedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }): Settlement {
    return new Settlement(
      UniqueId.create(props.id),
      UniqueId.create(props.transactionId),
      UniqueId.create(props.fromAccountId),
      UniqueId.create(props.toAccountId),
      Money.create(props.amount),
      props.isConfirmed,
      props.confirmedAt,
      props.createdAt,
      props.updatedAt,
    );
  }

  // --- Getters ---

  get id(): UniqueId {
    return this._id;
  }

  get transactionId(): UniqueId {
    return this._transactionId;
  }

  get fromAccountId(): UniqueId {
    return this._fromAccountId;
  }

  get toAccountId(): UniqueId {
    return this._toAccountId;
  }

  get amount(): Money {
    return this._amount;
  }

  get isConfirmed(): boolean {
    return this._isConfirmed;
  }

  get confirmedAt(): Date | null {
    return this._confirmedAt;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  // --- Mutations ---

  confirm(): void {
    if (this._isConfirmed) {
      throw new Error('Settlement is already confirmed');
    }
    this._isConfirmed = true;
    this._confirmedAt = new Date();
    this._updatedAt = new Date();
  }

  unconfirm(): void {
    if (!this._isConfirmed) {
      throw new Error('Settlement is not confirmed');
    }
    this._isConfirmed = false;
    this._confirmedAt = null;
    this._updatedAt = new Date();
  }

  /**
   * Update amount when the linked transaction is edited.
   */
  updateAmount(amount: number): void {
    if (amount <= 0) {
      throw new Error('Settlement amount must be positive');
    }
    this._amount = Money.create(amount);
    this._updatedAt = new Date();
  }
}
