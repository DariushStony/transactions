import { type ISettlementRepository } from '@/modules/domain/repositories/i-settlement-repository';
import { SettlementMapper } from '../../mappers';
import { type SettlementDTO } from '../../dtos';
import { EntityNotFoundError } from '@/modules/domain/errors';

/**
 * ConfirmSettlementUseCase
 *
 * Marks a settlement as confirmed (paid/resolved).
 */
export class ConfirmSettlementUseCase {
  constructor(private readonly settlementRepo: ISettlementRepository) {}

  async execute(id: string): Promise<SettlementDTO> {
    const settlement = await this.settlementRepo.findById(id);
    if (!settlement) {
      throw new EntityNotFoundError('Settlement', id);
    }

    settlement.confirm();
    await this.settlementRepo.update(settlement);
    return SettlementMapper.toDTO(settlement);
  }
}
