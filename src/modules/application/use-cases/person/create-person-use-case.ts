import { type IPersonRepository } from '@/modules/domain/repositories/i-person-repository';
import { Person } from '@/modules/domain/entities/person';
import { PersonMapper } from '../../mappers';
import { type CreatePersonDTO, type PersonDTO } from '../../dtos';
import { DuplicateEntityError } from '@/modules/domain/errors';

export class CreatePersonUseCase {
  constructor(private readonly personRepo: IPersonRepository) {}

  async execute(dto: CreatePersonDTO): Promise<PersonDTO> {
    const exists = await this.personRepo.existsByName(dto.name.trim());
    if (exists) {
      throw new DuplicateEntityError('Person', 'name', dto.name);
    }

    const person = Person.create({ name: dto.name });
    await this.personRepo.create(person);
    return PersonMapper.toDTO(person);
  }
}
