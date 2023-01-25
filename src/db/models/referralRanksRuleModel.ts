import { getRepository } from 'typeorm';
import { ReferralRanksRule } from '../../db/entity';

class ReferralRanksRuleModel {
  getAll() {
    return getRepository(ReferralRanksRule).find({
      order: {
        tokensFrom: 'ASC',
      },
    });
  }

  getInitRank() {
    return getRepository(ReferralRanksRule).findOne({
      where: {
        tokensFrom: 0,
      },
    });
  }

  removeAll() {
    return getRepository(ReferralRanksRule).delete({});
  }

  insert(rule) {
    return getRepository(ReferralRanksRule).insert(rule);
  }
}

export const referralRanksRuleModel = new ReferralRanksRuleModel();
