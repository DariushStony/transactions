import { type IAccountRepository } from '@/modules/domain/repositories/i-account-repository';
import { AccountMapper } from '../../mappers';
import { type AccountDTO } from '../../dtos';

export class GetAccountsUseCase {
  constructor(private readonly accountRepo: IAccountRepository) {}

  async execute(): Promise<AccountDTO[]> {
    const accounts = await this.accountRepo.findAll();
    const result: AccountDTO[] = [];
    for (const account of accounts) {
      const personIds = await this.accountRepo.getPersonIds(account.id.value);
      result.push(AccountMapper.toDTO(account, personIds));
    }
    return result;
  }
}
