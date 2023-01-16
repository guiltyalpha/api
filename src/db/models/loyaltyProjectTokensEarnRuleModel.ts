import { getRepository } from 'typeorm';
import { LoyaltyProjectTokensEarnRule } from '../../db/entity';

class LoyaltyProjectTokensEarnRuleModel {
  getAll() {
    return getRepository(LoyaltyProjectTokensEarnRule).find({ order: { totalUsers: 'ASC' } });
  }
}

export const loyaltyProjectTokensEarnRuleModel = new LoyaltyProjectTokensEarnRuleModel();
