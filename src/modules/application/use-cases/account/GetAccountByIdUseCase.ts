import { IAccountRepository } from "@/modules/domain/repositories/IAccountRepository";
import { AccountMapper } from "../../mappers";
import { AccountDTO } from "../../dtos";
import { EntityNotFoundError } from "@/modules/domain/errors";

export class GetAccountByIdUseCase {
  constructor(private readonly accountRepo: IAccountRepository) {}

  async execute(id: string): Promise<AccountDTO> {
    const account = await this.accountRepo.findById(id);
    if (!account) {
      throw new EntityNotFoundError("Account", id);
    }
    const personIds = await this.accountRepo.getPersonIds(id);
    return AccountMapper.toDTO(account, personIds);
  }
}
