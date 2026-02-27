import { type ISettlementRepository } from '@/modules/domain/repositories/i-settlement-repository';
import { SettlementMapper } from '../../mappers';
import { type SettlementDTO } from '../../dtos';
import { EntityNotFoundError } from '@/modules/domain/errors';

/**
 * UnconfirmSettlementUseCase
 *
 * Reverts a confirmed settlement back to unconfirmed.
 */
export class UnconfirmSettlementUseCase {
  constructor(private readonly settlementRepo: ISettlementRepository) {}

  async execute(id: string): Promise<SettlementDTO> {
    const settlement = await this.settlementRepo.findById(id);
    if (!settlement) {
      throw new EntityNotFoundError('Settlement', id);
    }

    settlement.unconfirm();
    await this.settlementRepo.update(settlement);
    return SettlementMapper.toDTO(settlement);
  }
}
