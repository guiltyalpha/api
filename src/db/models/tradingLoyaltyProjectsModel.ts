import { getRepository } from 'typeorm';
import { TradingLoyaltyProjects } from '../entity/TradingLoyaltyProjects';

class TradingLoyaltyProjectsModel {
  create(loyaltyProjectIds: number[]) {
    const tradingRecords = loyaltyProjectIds.map((loyaltyProjectId) =>
      getRepository(TradingLoyaltyProjects).create({
        loyaltyProjectId,
      }),
    );

    getRepository(TradingLoyaltyProjects).save(tradingRecords);
  }

  async purge() {
    const records = await getRepository(TradingLoyaltyProjects).find();
    await getRepository(TradingLoyaltyProjects).remove(records);
  }
}

export const tradingLoyaltyProjectsModel = new TradingLoyaltyProjectsModel();
