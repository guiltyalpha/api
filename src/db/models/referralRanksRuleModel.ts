import { getRepository, In } from 'typeorm';
import { ReferralRanksRule } from '../../db/entity';

class ReferralRanksRuleModel {
  getAll() {
    return getRepository(ReferralRanksRule).find();
  }

  removeAll() {
    return getRepository(ReferralRanksRule).clear();
  }

  insert(rule) {
    return getRepository(ReferralRanksRule).insert(rule);
  }
}

export const referralRanksRuleModel = new ReferralRanksRuleModel();
