import { UniqueId } from "../value-objects/UniqueId";

/**
 * Category Entity
 *
 * User-defined transaction category.
 * Supports name, color (hex), and optional icon identifier.
 */
export class Category {
  private readonly _id: UniqueId;
  private _name: string;
  private _color: string;
  private _icon: string | null;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(
    id: UniqueId,
    name: string,
    color: string,
    icon: string | null,
    createdAt: Date,
    updatedAt: Date,
  ) {
    this._id = id;
    this._name = name;
    this._color = color;
    this._icon = icon;
    this._createdAt = createdAt;
    this._updatedAt = updatedAt;
  }

  static create(props: {
    name: string;
    color: string;
    icon?: string | null;
    id?: string;
  }): Category {
    Category.validateName(props.name);
    Category.validateColor(props.color);
    const now = new Date();
    return new Category(
      UniqueId.create(props.id),
      props.name.trim(),
      props.color.trim(),
      props.icon?.trim() ?? null,
      now,
      now,
    );
  }

  static reconstitute(props: {
    id: string;
    name: string;
    color: string;
    icon: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): Category {
    return new Category(
      UniqueId.create(props.id),
      props.name,
      props.color,
      props.icon,
      props.createdAt,
      props.updatedAt,
    );
  }

  private static validateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new Error("Category name cannot be empty");
    }
    if (name.trim().length > 50) {
      throw new Error("Category name cannot exceed 50 characters");
    }
  }

  private static validateColor(color: string): void {
    const hexRegex = /^#[0-9a-fA-F]{6}$/;
    if (!hexRegex.test(color.trim())) {
      throw new Error(
        "Category color must be a valid hex color (e.g. #FF5733)",
      );
    }
  }

  get id(): UniqueId {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get color(): string {
    return this._color;
  }

  get icon(): string | null {
    return this._icon;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  update(props: { name?: string; color?: string; icon?: string | null }): void {
    if (props.name !== undefined) {
      Category.validateName(props.name);
      this._name = props.name.trim();
    }
    if (props.color !== undefined) {
      Category.validateColor(props.color);
      this._color = props.color.trim();
    }
    if (props.icon !== undefined) {
      this._icon = props.icon?.trim() ?? null;
    }
    this._updatedAt = new Date();
  }
}
