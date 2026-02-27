import { IPersonRepository } from "@/modules/domain/repositories/IPersonRepository";
import { EntityNotFoundError } from "@/modules/domain/errors";

export class DeletePersonUseCase {
  constructor(private readonly personRepo: IPersonRepository) {}

  async execute(id: string): Promise<void> {
    const person = await this.personRepo.findById(id);
    if (!person) {
      throw new EntityNotFoundError("Person", id);
    }
    await this.personRepo.delete(id);
  }
}
