import { getRepository, In } from 'typeorm';
import {
  Investor,
  LoyaltyProject,
  TokensStorage,
  TokensStorageHistory,
  ReferralInfo,
  Token,
  ReferralRanksRule,
} from '../../../db/entity';
import { TokensStorageHistoryTypes } from '../../../shared/interfaces/index';

import { calculateProfitTable } from './LoyaltyProjectTokensEarnRule';

export const handleCompletedLoyaltyProjects = async () => {
  await updateTokenAmount();
  await updateReferralRanks();
  await updateMonthlyRefferalValue();
};

const updateTokenAmount = async () => {
  const loyaltyProjects = await getRepository(LoyaltyProject)
    .createQueryBuilder('loyaltyProject')
    .where('loyaltyProject.endAt <= now()')
    .andWhere('loyaltyProject.tokenId is not null')
    .andWhere('loyaltyProject.tokensAmount > 0')
    .andWhere('loyaltyProject.complited = :complited', { complited: false })
    .leftJoinAndSelect('loyaltyProject.loyaltyProjectProgresses', 'lpp')
    .leftJoinAndSelect('loyaltyProject.token', 't')
    .getMany();
  if (loyaltyProjects.length > 0) {
    for (const loyaltyProject of loyaltyProjects) {
      if (loyaltyProject.token) {
        const scoreBoard = loyaltyProject.loyaltyProjectProgresses.sort((a, b) => b.earnedPoints - a.earnedPoints);
        const rules = await calculateProfitTable(loyaltyProject.tokensAmount, scoreBoard.length);
        for (const rule of rules) {
          const loyaltyProjectProgresses = scoreBoard.filter(
            (place, index) => index + 1 >= rule.startPlace && index + 1 <= rule.endPlace,
          );
          for (const loyaltyProjectProgress of loyaltyProjectProgresses) {
            const tokenStorageId = await updateTokensStorage(
              loyaltyProject.token.id,
              loyaltyProjectProgress.investorId,
              rule.rewardPerPlace,
            );
            await updateTokensHistory(loyaltyProject, tokenStorageId, rule.rewardPerPlace);
            await updateReferralInfo(loyaltyProjectProgress.investorId, rule.rewardPerPlace);
          }
        }
        loyaltyProject.complited = true;
        await getRepository(LoyaltyProject).save(loyaltyProject);
      }
    }
  }
};

const updateTokensStorage = async (tokenId: Token['id'], investorId: Investor['id'], tokenAmount: number) => {
  let tokenStorage = await getRepository(TokensStorage).findOne({
    where: { investorId: investorId, tokenId },
  });

  if (!tokenStorage) {
    tokenStorage = new TokensStorage();
    tokenStorage.investorId = investorId;
    tokenStorage.tokenId = tokenId;
    tokenStorage.amount = 0;
  }
  tokenStorage.amount += tokenAmount;
  await getRepository(TokensStorage).save(tokenStorage);
  return tokenStorage.id;
};

const updateTokensHistory = async (loyaltyProject: LoyaltyProject, tokenSotrageId: number, tokenAmount: number) => {
  const tokenStorageHistory = new TokensStorageHistory();
  if (loyaltyProject.token) {
    tokenStorageHistory.tokenId = loyaltyProject.token?.id;
  }
  tokenStorageHistory.tokenSotrageId = tokenSotrageId;
  tokenStorageHistory.loyaltyProjectId = loyaltyProject.id;
  tokenStorageHistory.amount = tokenAmount;
  tokenStorageHistory.type = TokensStorageHistoryTypes.loyaltyProject;
  await getRepository(TokensStorageHistory).save(tokenStorageHistory);
};

const updateReferralInfo = async (investorId: number, tokenAmount: number) => {
  const referralInfo = await getRepository(ReferralInfo).findOneOrFail({
    where: { investorId: investorId },
    relations: ['referrer'],
  });
  referralInfo.personalVolume += tokenAmount;
  await getRepository(ReferralInfo).save(referralInfo);
  if (referralInfo.referrersGroupIds.length > 0) {
    const referrersGroup = await getRepository(ReferralInfo).find({
      where: { id: In(referralInfo.referrersGroupIds) },
    });
    for (const referrer of referrersGroup) {
      referrer.groupVolume += tokenAmount;
      await getRepository(ReferralInfo).save(referrer);
    }
  }
};

const updateReferralRanks = async () => {
  const referralRules = await getRepository(ReferralRanksRule).find();
  const referralInfos = await getRepository(ReferralInfo).find({ relations: ['referrals'] });
  for (const referralInfo of referralInfos) {
    const sortedReferrals = referralInfo.referrals.sort((a, b) => {
      return a.groupVolume - b.groupVolume;
    });
    const referralData = sortedReferrals.map((r) => {
      return { fullVolume: r.groupVolume + r.personalVolume };
    });
    for (const rule of referralRules) {
      let referralRankVolume = 0;
      let rankVolum = rule.tokensFrom;
      const maxChank = rankVolum / 2;
      for (const referral of referralData) {
        if (referral.fullVolume > 0 && rankVolum != 0) {
          if (referral.fullVolume >= maxChank && rankVolum >= maxChank) {
            rankVolum -= maxChank;
            referral.fullVolume -= maxChank;
            referralRankVolume += maxChank;
          } else if (referral.fullVolume < rankVolum) {
            rankVolum -= referral.fullVolume;
            referralRankVolume += referral.fullVolume;
            referral.fullVolume = 0;
          } else if (referral.fullVolume > rankVolum) {
            referral.fullVolume -= rankVolum;
            referralRankVolume += rankVolum;
            rankVolum = 0;
          }
        }
        if (rankVolum == 0) {
          referralInfo.referralRanksRule = rule;
          referralInfo.referralRankReachedVolume = referralRankVolume;
          break;
        }
      }
      if (rankVolum > 0) {
        break;
      }
    }
    await getRepository(ReferralInfo).save(referralInfo);
  }
};

const updateMonthlyRefferalValue = async () => {
  let monthlyRefferalVolume = 0;
  const referralInfos = await getRepository(ReferralInfo).find({ relations: ['referrals', 'referralRanksRule'] });
  for (const referralInfo of referralInfos) {
    if (referralInfo.referralRanksRule) {
      const mainProfit = referralInfo.referralRanksRule.profit;
      for (const referral of referralInfo.referrals) {
        monthlyRefferalVolume += (referral.personalVolume / 100) * mainProfit;
        if (referral.referralRanksRule) {
          const subProfit = mainProfit - referral.referralRanksRule.profit;
          monthlyRefferalVolume += (referral.groupVolume / 100) * subProfit;
        }
        referralInfo.monthlyReferralVolume = parseInt(monthlyRefferalVolume.toFixed(0));
      }
      await getRepository(ReferralInfo).save(referralInfo);
    }
  }
};
