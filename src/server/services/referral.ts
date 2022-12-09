import { getRepository } from 'typeorm';

import { Investor } from '../../db/entity/Investor';
import { ReferralInfo } from '../../db/entity/ReferralInfo';

import { generateUniqCode } from '../../shared/crypto';

export const createReferalInfo = async (investorId: Investor['id']): Promise<ReferralInfo> => {
  const referralInfo = new ReferralInfo();
  referralInfo.code = generateUniqCode(7);
  referralInfo.investorId = investorId;
  return getRepository(ReferralInfo).save(referralInfo);
};

export const addReferral = async (referrer: ReferralInfo, refferal: ReferralInfo) => {
  refferal.referrer = referrer;
  await getRepository(ReferralInfo).save(refferal);
};

export const getReferalInfo = async (investorId: Investor['id']): Promise<ReferralInfo> => {
  return getRepository(ReferralInfo).findOneOrFail({ where: { investorId }, relations: ['referrer'] });
};

export const getReferalInfobyCode = (code: ReferralInfo['code']) => {
  return getRepository(ReferralInfo).findOne({ where: { code } });
};
