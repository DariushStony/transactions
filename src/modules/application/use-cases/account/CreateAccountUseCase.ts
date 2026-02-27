import { IAccountRepository } from "@/modules/domain/repositories/IAccountRepository";
import { Account } from "@/modules/domain/entities/Account";
import { AccountMapper } from "../../mappers";
import { CreateAccountDTO, AccountDTO } from "../../dtos";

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
