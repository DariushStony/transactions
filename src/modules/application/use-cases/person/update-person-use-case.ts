import { type IPersonRepository } from '@/modules/domain/repositories/i-person-repository';
import { PersonMapper } from '../../mappers';
import { type PersonDTO, type UpdatePersonDTO } from '../../dtos';
import { EntityNotFoundError } from '@/modules/domain/errors';

export class UpdatePersonUseCase {
  constructor(private readonly personRepo: IPersonRepository) {}

  async execute(dto: UpdatePersonDTO): Promise<PersonDTO> {
    const person = await this.personRepo.findById(dto.id);
    if (!person) {
      throw new EntityNotFoundError('Person', dto.id);
    }

    person.updateName(dto.name);
    await this.personRepo.update(person);
    return PersonMapper.toDTO(person);
  }
}
