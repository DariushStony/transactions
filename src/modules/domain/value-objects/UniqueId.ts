import { v4 as uuidv4 } from "uuid";

/**
 * UniqueId Value Object
 *
 * Immutable identifier wrapping UUID strings.
 * Ensures identity comparison by value, not reference.
 */
export class UniqueId {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static create(value?: string): UniqueId {
    if (value !== undefined) {
      UniqueId.validate(value);
    }
    return new UniqueId(value ?? uuidv4());
  }

  private static validate(value: string): void {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(value)) {
      throw new Error(`Invalid UUID format: ${value}`);
    }
  }

  get value(): string {
    return this._value;
  }

  equals(other: UniqueId): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
