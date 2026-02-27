import { IPersonRepository } from "@/modules/domain/repositories/IPersonRepository";
import { Person } from "@/modules/domain/entities/Person";
import { PersonMapper } from "../../mappers";
import { CreatePersonDTO, PersonDTO } from "../../dtos";
import { DuplicateEntityError } from "@/modules/domain/errors";

export class CreatePersonUseCase {
  constructor(private readonly personRepo: IPersonRepository) {}

  async execute(dto: CreatePersonDTO): Promise<PersonDTO> {
    const exists = await this.personRepo.existsByName(dto.name.trim());
    if (exists) {
      throw new DuplicateEntityError("Person", "name", dto.name);
    }

    const person = Person.create({ name: dto.name });
    await this.personRepo.create(person);
    return PersonMapper.toDTO(person);
  }
}
