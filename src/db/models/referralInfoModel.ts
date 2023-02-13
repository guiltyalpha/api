import { getRepository, In } from 'typeorm';
import { ReferralInfo, ReferralRanksRule } from '../../db/entity';
import { generateUniqCode } from '../../shared/crypto';

class ReferralInfoModel {
  getAll() {
    return getRepository(ReferralInfo)
      .createQueryBuilder('referralInfo')
      .leftJoinAndSelect('referralInfo.referralRanksRule', 'referralRanksRule')
      .leftJoinAndSelect('referralInfo.referrals', 'referrals')
      .leftJoinAndSelect('referrals.referralRanksRule', 'referralsRanksRule')
      .getMany();
  }

  getWithPersonalGroupVolume() {
    return getRepository(ReferralInfo)
      .createQueryBuilder('ri')
      .where('ri.groupVolume > 0 OR ri.personalVolume > 0 OR ri.monthlyReferralVolume > 0')
      .leftJoinAndSelect('ri.referralRanksRule', 'referralRanksRule')
      .getMany();
  }

  getByInvestorId(investorId: number) {
    return getRepository(ReferralInfo).findOneOrFail({
      where: { investorId },
      relations: ['referrer', 'referrals'],
    });
  }
  countByInvestorId(investorId: number) {
    return getRepository(ReferralInfo).count({
      where: { investorId },
      relations: ['referrer'],
    });
  }

  getByReferrersIds(referrersGroupIds) {
    return getRepository(ReferralInfo).find({
      where: { id: In(referrersGroupIds) },
    });
  }

  getbyCode = (code: ReferralInfo['code']) => {
    return getRepository(ReferralInfo).findOne({ where: { code } });
  };

  create(investorId: number, initRank?: ReferralRanksRule) {
    const referralInfo = new ReferralInfo();
    referralInfo.code = generateUniqCode(7);
    referralInfo.investorId = investorId;
    if (initRank) {
      referralInfo.referralRanksRule = initRank;
    }
    return getRepository(ReferralInfo).save(referralInfo);
  }

  addReferral(referrer: ReferralInfo, referral: ReferralInfo) {
    if (referral.referrals.length === 0) {
      referral.referrer = referrer;

      referral.referrersGroupIds = referrer.referrersGroupIds;
      referral.referrersGroupIds.push(referrer.id);
    }

    return getRepository(ReferralInfo).save(referral);
  }

  update(referralInfo: ReferralInfo) {
    return getRepository(ReferralInfo).save(referralInfo);
  }
}

export const referralInfoModel = new ReferralInfoModel();
