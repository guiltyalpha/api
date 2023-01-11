import { getRepository } from 'typeorm';
import { InvestorLevelsRule } from '../../db/entity';

class InvestorLevelsRuleModel {
  getAll() {
    return getRepository(InvestorLevelsRule).find();
  }
}

export const investorLevelsRuleModel = new InvestorLevelsRuleModel();
