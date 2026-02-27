import { type Person } from '../entities/person';

/**
 * IPersonRepository
 *
 * Contract for Person persistence.
 * Defined in Domain layer — implemented in Infrastructure.
 */
export interface IPersonRepository {
  findById(id: string): Promise<Person | null>;
  findAll(): Promise<Person[]>;
  create(person: Person): Promise<void>;
  update(person: Person): Promise<void>;
  delete(id: string): Promise<void>;
  existsByName(name: string): Promise<boolean>;
}
