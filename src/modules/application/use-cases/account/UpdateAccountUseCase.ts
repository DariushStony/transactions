import { IAccountRepository } from "@/modules/domain/repositories/IAccountRepository";
import { AccountMapper } from "../../mappers";
import { UpdateAccountDTO, AccountDTO } from "../../dtos";
import { EntityNotFoundError } from "@/modules/domain/errors";

export class UpdateAccountUseCase {
  constructor(private readonly accountRepo: IAccountRepository) {}

  async execute(dto: UpdateAccountDTO): Promise<AccountDTO> {
    const account = await this.accountRepo.findById(dto.id);
    if (!account) {
      throw new EntityNotFoundError("Account", dto.id);
    }

    account.update({
      name: dto.name,
      cardNumber: dto.cardNumber,
      bankName: dto.bankName,
    });

    await this.accountRepo.update(account, dto.personIds);
    const personIds =
      dto.personIds ?? (await this.accountRepo.getPersonIds(dto.id));
    return AccountMapper.toDTO(account, personIds);
  }
}
