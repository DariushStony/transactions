import { IPersonRepository } from "@/modules/domain/repositories/IPersonRepository";
import { PersonMapper } from "../../mappers";
import { PersonDTO } from "../../dtos";

export class GetPersonsUseCase {
  constructor(private readonly personRepo: IPersonRepository) {}

  async execute(): Promise<PersonDTO[]> {
    const persons = await this.personRepo.findAll();
    return persons.map(PersonMapper.toDTO);
  }
}
