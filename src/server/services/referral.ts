import { getRepository, In } from 'typeorm';

import { Investor } from '../../db/entity/Investor';
import { ReferralInfo } from '../../db/entity/ReferralInfo';

import { generateUniqCode } from '../../shared/crypto';

export const createReferralInfo = async (investorId: Investor['id']): Promise<ReferralInfo> => {
  const referralInfo = new ReferralInfo();
  referralInfo.code = generateUniqCode(7);
  referralInfo.investorId = investorId;
  return getRepository(ReferralInfo).save(referralInfo);
};

export const addReferral = async (referrer: ReferralInfo, referral: ReferralInfo) => {
  referral.referrer = referrer;

  referral.referrersGroupIds = referrer.referrersGroupIds;
  referral.referrersGroupIds.push(referrer.id);

  await getRepository(ReferralInfo).save(referral);
};

export const getReferralInfo = async (investorId: Investor['id']): Promise<ReferralInfo> => {
  return getRepository(ReferralInfo).findOneOrFail({ where: { investorId }, relations: ['referrer'] });
};

export const getReferralInfobyCode = (code: ReferralInfo['code']) => {
  return getRepository(ReferralInfo).findOne({ where: { code } });
};

