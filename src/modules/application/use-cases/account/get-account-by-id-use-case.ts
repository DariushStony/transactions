import { type IAccountRepository } from '@/modules/domain/repositories/i-account-repository';
import { AccountMapper } from '../../mappers';
import { type AccountDTO } from '../../dtos';
import { EntityNotFoundError } from '@/modules/domain/errors';

export class GetAccountByIdUseCase {
  constructor(private readonly accountRepo: IAccountRepository) {}

  async execute(id: string): Promise<AccountDTO> {
    const account = await this.accountRepo.findById(id);
    if (!account) {
      throw new EntityNotFoundError('Account', id);
    }
    const personIds = await this.accountRepo.getPersonIds(id);
    return AccountMapper.toDTO(account, personIds);
  }
}
