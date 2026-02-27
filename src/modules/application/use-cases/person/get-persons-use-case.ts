import { type IPersonRepository } from '@/modules/domain/repositories/i-person-repository';
import { PersonMapper } from '../../mappers';
import { type PersonDTO } from '../../dtos';

export class GetPersonsUseCase {
  constructor(private readonly personRepo: IPersonRepository) {}

  async execute(): Promise<PersonDTO[]> {
    const persons = await this.personRepo.findAll();
    return persons.map(PersonMapper.toDTO);
  }
}
