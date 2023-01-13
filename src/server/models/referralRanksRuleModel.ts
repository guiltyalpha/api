import { getRepository } from 'typeorm';
import { ReferralRanksRule } from '../../db/entity';

class ReferralRanksRuleModel {
  getAll() {
    return getRepository(ReferralRanksRule).find();
  }
}

export const referralRanksRuleModel = new ReferralRanksRuleModel();
