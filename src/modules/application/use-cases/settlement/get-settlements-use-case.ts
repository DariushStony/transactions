import { type ISettlementRepository } from '@/modules/domain/repositories/i-settlement-repository';
import { SettlementMapper } from '../../mappers';
import { type SettlementDTO } from '../../dtos';

export class GetSettlementsUseCase {
  constructor(private readonly settlementRepo: ISettlementRepository) {}

  async execute(): Promise<SettlementDTO[]> {
    const settlements = await this.settlementRepo.findAll();
    return settlements.map(SettlementMapper.toDTO);
  }
}
