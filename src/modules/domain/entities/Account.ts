import { UniqueId } from "../value-objects/UniqueId";

/**
 * Account Entity (Aggregate Root)
 *
 * Represents a financial account (bank card).
 * Can be shared across multiple persons (many-to-many).
 */
export class Account {
  private readonly _id: UniqueId;
  private _name: string;
  private _cardNumber: string;
  private _bankName: string;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(
    id: UniqueId,
    name: string,
    cardNumber: string,
    bankName: string,
    createdAt: Date,
    updatedAt: Date,
  ) {
    this._id = id;
    this._name = name;
    this._cardNumber = cardNumber;
    this._bankName = bankName;
    this._createdAt = createdAt;
    this._updatedAt = updatedAt;
  }

  static create(props: {
    name: string;
    cardNumber: string;
    bankName: string;
    id?: string;
  }): Account {
    Account.validateName(props.name);
    Account.validateCardNumber(props.cardNumber);
    Account.validateBankName(props.bankName);
    const now = new Date();
    return new Account(
      UniqueId.create(props.id),
      props.name.trim(),
      props.cardNumber.trim(),
      props.bankName.trim(),
      now,
      now,
    );
  }

  static reconstitute(props: {
    id: string;
    name: string;
    cardNumber: string;
    bankName: string;
    createdAt: Date;
    updatedAt: Date;
  }): Account {
    return new Account(
      UniqueId.create(props.id),
      props.name,
      props.cardNumber,
      props.bankName,
      props.createdAt,
      props.updatedAt,
    );
  }

  private static validateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new Error("Account name cannot be empty");
    }
    if (name.trim().length > 100) {
      throw new Error("Account name cannot exceed 100 characters");
    }
  }

  private static validateCardNumber(cardNumber: string): void {
    if (!cardNumber || cardNumber.trim().length === 0) {
      throw new Error("Card number cannot be empty");
    }
    if (cardNumber.trim().length > 30) {
      throw new Error("Card number cannot exceed 30 characters");
    }
  }

  private static validateBankName(bankName: string): void {
    if (!bankName || bankName.trim().length === 0) {
      throw new Error("Bank name cannot be empty");
    }
    if (bankName.trim().length > 100) {
      throw new Error("Bank name cannot exceed 100 characters");
    }
  }

  get id(): UniqueId {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get cardNumber(): string {
    return this._cardNumber;
  }

  get bankName(): string {
    return this._bankName;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  update(props: {
    name?: string;
    cardNumber?: string;
    bankName?: string;
  }): void {
    if (props.name !== undefined) {
      Account.validateName(props.name);
      this._name = props.name.trim();
    }
    if (props.cardNumber !== undefined) {
      Account.validateCardNumber(props.cardNumber);
      this._cardNumber = props.cardNumber.trim();
    }
    if (props.bankName !== undefined) {
      Account.validateBankName(props.bankName);
      this._bankName = props.bankName.trim();
    }
    this._updatedAt = new Date();
  }
}
