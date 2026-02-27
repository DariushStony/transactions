import { type IPersonRepository } from '@/modules/domain/repositories/i-person-repository';
import { PersonMapper } from '../../mappers';
import { type PersonDTO } from '../../dtos';
import { EntityNotFoundError } from '@/modules/domain/errors';

export class GetPersonByIdUseCase {
  constructor(private readonly personRepo: IPersonRepository) {}

  async execute(id: string): Promise<PersonDTO> {
    const person = await this.personRepo.findById(id);
    if (!person) {
      throw new EntityNotFoundError('Person', id);
    }
    return PersonMapper.toDTO(person);
  }
}
