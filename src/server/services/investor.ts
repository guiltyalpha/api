import { getRepository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

import { Investor, InvestorLevelsRule, ReferralRanksRule, ReferralInfo, TokensStorageHistory } from '../../db/entity/';
import { createReferralInfo } from './referral';
import { TokensStorageHistoryTypes } from '../../shared/interfaces/index';
import { updateTokensStorage, createTokensStorage } from './tokenStorage';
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
  // TODO Need merge with authorization
  const savedInvestor = new Investor();
  savedInvestor.wallet = wallet.toLowerCase();
  savedInvestor.nonce = generateNonce();
  const investor = await getRepository(Investor).save(savedInvestor);
  await createReferralInfo(investor.id);
  await createTokensStorage(investor.id);
  return investor;
};

export const updateInvestorsNonce = (investor: Investor) => {
  investor.nonce = generateNonce();
  return getRepository(Investor).save(investor);
};

const generateNonce = () => uuidv4();

export const claimReferralTokens = async (investorId: Investor['id']) => {
  // TODO Need merge with authorization
  const referralInfo = await getRepository(ReferralInfo).findOneOrFail({ where: { investorId } });
  const tokenSotrage = await updateTokensStorage(investorId, referralInfo.availableToClaim);
  if (referralInfo.availableToClaim > 0) {
    await updateTokensHistory(referralInfo.availableToClaim, tokenSotrage.id, TokensStorageHistoryTypes.referral);
    referralInfo.availableToClaim = 0;
    await getRepository(ReferralInfo).save(referralInfo);
  }
  const investor = await getRepository(Investor).findOneOrFail({ where: { id: investorId } });
  const tokensStorageHistory = await getRepository(TokensStorageHistory).find({
    where: { tokenSotrageId: tokenSotrage.id },
  });
  const levels = await getRepository(InvestorLevelsRule).find();
  const currentLevel = levels[levels.findIndex((level) => level.tokensFrom > tokenSotrage.amount) - 1];
  const response = {
    alphaGultyIncome: {
      totalTokens: investor.tokensStorage.amount,
      currentLevel,
      referralIncome: tokensStorageHistory
        .filter((tsh) => tsh.type === TokensStorageHistoryTypes.referral)
        .reduce((previousValue, tsh) => previousValue + tsh.amount, 0),
    },
    availableReferralIncome: {
      availableToClaim: 0,
    },
  };
  return response;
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
  const levels = (await getRepository(InvestorLevelsRule).find()).map((level) => {
    return { tokensFrom: level.tokensFrom, name: level.name, number: level.number };
  });
  const nextRanks = (await getRepository(ReferralRanksRule).find())
    .map((rank) => {
      return { tokensFrom: rank.tokensFrom, name: rank.name, profit: rank.profit };
    })
    .filter((rank) => rank.tokensFrom >= investor.referralInfo.referralRanksRule.tokensFrom);
  const currentLevel = levels[levels.findIndex((level) => level.tokensFrom > investor.tokensStorage.amount) - 1];

  const namedLevels = [levels[0]];

  levels.forEach((level) => {
    if (level.name == namedLevels[namedLevels.length - 1].name) {
      namedLevels.pop();
    }
    namedLevels.push(level);
  });

  const alphaLoyalty = investor.tokensStorage.tokensStorageHistory
    .filter((tsh) => tsh.type === TokensStorageHistoryTypes.loyaltyProject)
    .reduce((previousValue, tsh) => previousValue + tsh.amount, 0);

  const referralIncomeByMounth = investor.referralInfo.referralInfoHistory.map((item) => {
    return { amount: item.amount, createdAt: item.createdAt };
  });

  const gropByRanks = gropByRank(investor.referralInfo.referrals);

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
      availableToClaim: investor.referralInfo.availableToClaim,
      referralIncomesLastMounth:
        referralIncomeByMounth.length > 0 ? referralIncomeByMounth[referralIncomeByMounth.length - 1] : 0,
    },
    currentReferralRank: {
      nextRanks,
      referralRankReachedVolume: investor.referralInfo.referralRankReachedVolume,
      currentRank: investor.referralInfo.referralRanksRule,
      volumeForNextRank: nextRanks[0].tokensFrom - investor.referralInfo.referralRankReachedVolume,
    },
    monthlyReferralVolume: {
      monthlyReferralVolume: investor.referralInfo.monthlyReferralVolume,
      currentProfit: investor.referralInfo.referralRanksRule.profit,
      monthlyGroupVolume: investor.referralInfo.groupVolume,
      referralTotal: investor.referralInfo.referrals.length,
      ranksTotal: Object.keys(gropByRanks).length,
      referralsByRanks: gropByRanks,
    },
  };
  return response;
};

const gropByRank = (referrals) => {
  const ranks = {};

  referrals.forEach(function (referral) {
    if (referral.referralRanksRule) {
      if (ranks[referral.referralRanksRule.name]) {
        ranks[referral.referralRanksRule.name].total += 1;
        ranks[referral.referralRanksRule.name].gropVolume += referral.groupVolume + referral.personalVolum;
      } else {
        ranks[referral.referralRanksRule.name] = {
          total: 1,
          gropVolume: referral.groupVolume + referral.personalVolume,
        };
      }
    }
  });
  return ranks;
};
