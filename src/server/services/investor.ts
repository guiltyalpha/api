import { getRepository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

import { Investor, InvestorLevelsRule, ReferralRanksRule, ReferralInfo } from '../../db/entity/';
import { createReferralInfo } from './referral';
import { TokensStorageHistoryTypes } from '../../shared/interfaces/index';
import { updateTokensStorage } from './tokenStorage';
import { updateTokensHistory } from './tokenStorageHistory';

export const getInvestor = async (wallet: Investor['wallet']) => {
  return getRepository(Investor).findOne({ where: { wallet: wallet.toLowerCase() } });
};

export const getInvestorOrCreate = async (wallet: Investor['wallet']) => {
  const investor = await getInvestor(wallet);

  if (investor) return investor;

  return createInvestor(wallet);
};

export const createInvestor = async (wallet: Investor['wallet']) => {
  const savedInvestor = new Investor();
  savedInvestor.wallet = wallet.toLowerCase();
  savedInvestor.nonce = generateNonce();
  const investor = await getRepository(Investor).save(savedInvestor);
  createReferralInfo(investor.id);
  return investor;
};

export const updateInvestorsNonce = (investor: Investor) => {
  investor.nonce = generateNonce();
  return getRepository(Investor).save(investor);
};

const generateNonce = () => uuidv4();

export const getReferralTokens = async (investorId: Investor['id']) => {
  const referralInfo = await getRepository(ReferralInfo).findOneOrFail({ where: { investorId } });
  if (referralInfo.availableToClaim > 0) {
    const tokenSotrage = await updateTokensStorage( investorId, referralInfo.availableToClaim);
    await updateTokensHistory(referralInfo.availableToClaim, tokenSotrage, TokensStorageHistoryTypes.referral);
    referralInfo.availableToClaim = 0;
    await getRepository(ReferralInfo).save(referralInfo);
  }
};

export const getInvestorFull = async (investorId: Investor['id']) => {
  const investor = await getRepository(Investor)
    .createQueryBuilder('investor')
    .leftJoinAndSelect('investor.loyaltyProjectProgresses', 'loyaltyProjectProgresses')
    .leftJoinAndSelect('investor.tokensStorage', 'tokensStorage')
    .leftJoinAndSelect('tokensStorage.tokensStorageHistory', 'tokensStorageHistory')
    .leftJoinAndSelect('tokensStorageHistory.loyaltyProject', 'loyaltyProject')
    .leftJoinAndSelect('investor.referralInfo', 'referralInfo')
    .leftJoinAndSelect('referralInfo.referralRanksRule', 'referralRanksRule')
    .leftJoinAndSelect('referralInfo.referralInfoHistory', 'referralInfoHistory')
    .leftJoinAndSelect('referralInfo.referrals', 'referrals')
    .leftJoinAndSelect('referrals.referralRanksRule', 'referralsRanksRule')
    .where(`investor.id = ${investorId}`)
    .getOneOrFail();
  const levels = await getRepository(InvestorLevelsRule).find();
  const ranks = await getRepository(ReferralRanksRule).find();
  const currentLevel = levels[levels.findIndex((level) => level.tokensFrom > investor.tokensStorage.amount) - 1];

  const namedLevels: InvestorLevelsRule[] = [levels[0]];

  levels.forEach((level) => {
    if (level.name == namedLevels[namedLevels.length - 1].name) {
      namedLevels.pop();
    }
    namedLevels.push(level);
  });

  const alphaLoyalty = investor.tokensStorage.tokensStorageHistory
    .filter((tsh) => tsh.type === TokensStorageHistoryTypes.loyaltyProject)
    .reduce((previousValue, tsh) => previousValue + tsh.amount, 0);

  const referralIncomeByMounth = investor.referralInfo.referralInfoHistory;

  const response = {
    alphaGultyIncome: {
      totalTokens: investor.tokensStorage.amount,
      currentLevel,
      levels,
      namedLevels,
      referralIncome: investor.tokensStorage.tokensStorageHistory
        .filter((tsh) => tsh.type === TokensStorageHistoryTypes.referral)
        .reduce((previousValue, tsh) => previousValue + tsh.amount, 0),
      alphaLoyalty,
    },
    alphaLoyaltyIncome: {
      alphaLoyalty,
      totalProjects: investor.loyaltyProjectProgresses.length,
      totalTasks: investor.loyaltyProjectProgresses.reduce(
        (previousValue, lpp) => previousValue + lpp.completedLoyaltyTasks.length,
        0,
      ),
      loyaltyProjects: investor.tokensStorage.tokensStorageHistory
        .filter((tsh) => tsh.type === TokensStorageHistoryTypes.loyaltyProject)
        .map((tsh) => {
          if (tsh.loyaltyProject) {
            return { amount: tsh.amount, loyaltyProjectsName: tsh.loyaltyProject.projectName };
          }
        }),
    },
    referralIncomeByMounth: {
      avarageByMounth:
        (referralIncomeByMounth.reduce((partialSum, rh) => partialSum + rh.amount, 0) / referralIncomeByMounth.length) |
        0,
      referralIncomeByMounth,
    },
    availableReferralIncome: {
      availableReferralIncome: investor.referralInfo.availableToClaim,
      referralIncomesLastMounth:
        referralIncomeByMounth.length > 0 ? referralIncomeByMounth[referralIncomeByMounth.length - 1] : 0,
    },
    currentReferralRank: {
      ranksList: ranks,
      referralRankReachedVolume: investor.referralInfo.referralRankReachedVolume,
      currentRank: investor.referralInfo.referralRanksRule,
    },
    monthlyReferralVolume: {
      monthlyReferralVolume: investor.referralInfo.monthlyReferralVolume,
      referralRankReachedVolume: investor.referralInfo.referralRankReachedVolume,
      currentProfit: investor.referralInfo.referralRanksRule.profit,
    },
    monthlyGroupVolume: {
      referralTotal: investor.referralInfo.referrals.length,
      monthlyGroupTokens: investor.referralInfo.groupVolume,
      referralsByRanks: gropByRank(investor.referralInfo.referrals),
    },
  };
  return response;
};

const gropByRank = (referrals) => {
  const ranks = {};

  referrals.forEach(function (referral) {
    if (referral.referralRanksRule) {
      if (ranks[referral.referralRanksRule.name]) {
        ranks[referral.referralRanksRule.name] += 1;
      } else {
        ranks[referral.referralRanksRule.name] = 1;
      }
    }
  });
  return ranks;
};
