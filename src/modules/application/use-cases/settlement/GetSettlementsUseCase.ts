import { ISettlementRepository } from "@/modules/domain/repositories/ISettlementRepository";
import { SettlementMapper } from "../../mappers";
import { SettlementDTO } from "../../dtos";

export class GetSettlementsUseCase {
  constructor(private readonly settlementRepo: ISettlementRepository) {}

  async execute(): Promise<SettlementDTO[]> {
    const settlements = await this.settlementRepo.findAll();
    return settlements.map(SettlementMapper.toDTO);
  }
}
