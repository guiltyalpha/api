import { getRepository } from 'typeorm';
import { ReferralInfo } from '../../../db/entity';

export const setTokensAvailableToClaim = async () => {
  const rules = await getRepository(ReferralInfo).createQueryBuilder('ri').where('ri.groupVolume > 0').getMany();

  return await Promise.all(
    rules.map(async (rule) => {
      rule.availableToClaim = rule.monthlyReferralVolume;
      rule.groupVolume = 0;
      rule.personalVolume = 0;
      rule.monthlyReferralVolume = 0;
      return getRepository(ReferralInfo).save(rule);
    }),
  );
};
