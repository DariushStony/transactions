import { IAccountRepository } from "@/modules/domain/repositories/IAccountRepository";
import { EntityNotFoundError } from "@/modules/domain/errors";

export class DeleteAccountUseCase {
  constructor(private readonly accountRepo: IAccountRepository) {}

  async execute(id: string): Promise<void> {
    const account = await this.accountRepo.findById(id);
    if (!account) {
      throw new EntityNotFoundError("Account", id);
    }
    await this.accountRepo.delete(id);
  }
}
