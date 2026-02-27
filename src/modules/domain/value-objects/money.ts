/**
 * Money Value Object
 *
 * Represents a monetary amount in IRR (Iranian Rial).
 * Immutable. All arithmetic returns new instances.
 * Uses integer arithmetic to avoid floating-point rounding errors.
 */
export class Money {
  private readonly _amount: number;
  private readonly _currency: string;

  private constructor(amount: number, currency: string = 'IRR') {
    this._amount = amount;
    this._currency = currency;
  }

  /**
   * Creates a Money instance.
   * @param amount Must be a finite number >= 0 for most operations.
   *               Negative is allowed internally for balance computations.
   */
  static create(amount: number, currency: string = 'IRR'): Money {
    if (!Number.isFinite(amount)) {
      throw new Error('Money amount must be a finite number');
    }
    return new Money(Math.round(amount), currency);
  }

  static zero(currency: string = 'IRR'): Money {
    return new Money(0, currency);
  }

  get amount(): number {
    return this._amount;
  }

  get currency(): string {
    return this._currency;
  }

  isZero(): boolean {
    return this._amount === 0;
  }

  isPositive(): boolean {
    return this._amount > 0;
  }

  isNegative(): boolean {
    return this._amount < 0;
  }

  add(other: Money): Money {
    this.ensureSameCurrency(other);
    return new Money(this._amount + other._amount, this._currency);
  }

  subtract(other: Money): Money {
    this.ensureSameCurrency(other);
    return new Money(this._amount - other._amount, this._currency);
  }

  negate(): Money {
    return new Money(-this._amount, this._currency);
  }

  abs(): Money {
    return new Money(Math.abs(this._amount), this._currency);
  }

  equals(other: Money): boolean {
    return this._amount === other._amount && this._currency === other._currency;
  }

  greaterThan(other: Money): boolean {
    this.ensureSameCurrency(other);
    return this._amount > other._amount;
  }

  lessThan(other: Money): boolean {
    this.ensureSameCurrency(other);
    return this._amount < other._amount;
  }

  private ensureSameCurrency(other: Money): void {
    if (this._currency !== other._currency) {
      throw new Error(
        `Currency mismatch: cannot operate on ${this._currency} and ${other._currency}`,
      );
    }
  }

  toString(): string {
    return `${this._amount.toLocaleString()} ${this._currency}`;
  }
}
