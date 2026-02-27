import { UniqueId } from "../value-objects/UniqueId";

/**
 * Person Entity (Aggregate Root)
 *
 * Represents a family member in the financial system.
 * A person can be associated with multiple accounts.
 */
export class Person {
  private readonly _id: UniqueId;
  private _name: string;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(
    id: UniqueId,
    name: string,
    createdAt: Date,
    updatedAt: Date,
  ) {
    this._id = id;
    this._name = name;
    this._createdAt = createdAt;
    this._updatedAt = updatedAt;
  }

  static create(props: { name: string; id?: string }): Person {
    Person.validateName(props.name);
    const now = new Date();
    return new Person(UniqueId.create(props.id), props.name.trim(), now, now);
  }

  static reconstitute(props: {
    id: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
  }): Person {
    return new Person(
      UniqueId.create(props.id),
      props.name,
      props.createdAt,
      props.updatedAt,
    );
  }

  private static validateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new Error("Person name cannot be empty");
    }
    if (name.trim().length > 100) {
      throw new Error("Person name cannot exceed 100 characters");
    }
  }

  get id(): UniqueId {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  updateName(name: string): void {
    Person.validateName(name);
    this._name = name.trim();
    this._updatedAt = new Date();
  }
}
