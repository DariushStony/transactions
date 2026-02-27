import { type IAccountRepository } from '@/modules/domain/repositories/i-account-repository';
import { Account } from '@/modules/domain/entities/account';
import { AccountMapper } from '../../mappers';
import { type CreateAccountDTO, type AccountDTO } from '../../dtos';

export class CreateAccountUseCase {
  constructor(private readonly accountRepo: IAccountRepository) {}

  async execute(dto: CreateAccountDTO): Promise<AccountDTO> {
    const account = Account.create({
      name: dto.name,
      cardNumber: dto.cardNumber,
      bankName: dto.bankName,
    });

    await this.accountRepo.create(account, dto.personIds);
    return AccountMapper.toDTO(account, dto.personIds);
  }
}
