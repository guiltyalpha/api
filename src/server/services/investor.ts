import { isAddress } from 'web3-utils';
import { discordTokenModel } from '../models/discordTokenModel';

import { Investor } from '../../db/entity/';
import { TokensStorageHistoryTypes } from '../../server/types/interfaces';
import { updateTokensStorage } from './tokenStorage';
import { investorModel } from '../models/investorModel';
import { referralInfoModel } from '../models/referralInfoModel';
import { telegramUserModel } from '../models/telegramUserModel';
import { twitterTokenModel } from '../models/twitterTokenModel';
import { tokensStorageHistoryModel } from '../models/tokensStorageHistoryModel';
import { investorLevelsRuleModel } from '../models/investorLevelsRuleModel';
import { referralRanksRuleModel } from '../models/referralRanksRuleModel';

import { ResponseInvestorDto, UpdateInvestorDto } from '../types/dto/InvestorDto';
import { transferOldLoyaltyProgress } from './loyalty/loyaltyProjectProgress';

export const getInvestorInfo = async (investorId: number): Promise<ResponseInvestorDto> => {
  const investorData = await investorModel.getByInvestorForResponse(investorId);
  return {
    wallet: investorData.wallet || null,
    username: investorData.username || `default_${investorData.id}`, // imposable for new users
    referralCode: null,
    connectedAccounts: {
      twitter: investorData.twitterTokens?.twitterUsername || null,
      discord: investorData.discordTokens?.discordUsername || null,
      telegram: investorData.telegramUser?.telegramUsername || null,
    },
  };
};

export const updateInvestor = async (investorId: number, updatedInvestorDto: UpdateInvestorDto) => {
  const investor = await investorModel.getByInvestorIdOrFail(investorId);

  if (updatedInvestorDto.wallet) {
    if (!isAddress(updatedInvestorDto.wallet)) throw new Error(`wallet: ${updatedInvestorDto.wallet} is wrong`);

    if (!investor.wallet) {
      // try to find old investor with same wallet
      const oldInvestor = await investorModel.getByWallet(updatedInvestorDto.wallet);
      if (oldInvestor) {
        oldInvestor.wallet = null;
        await investorModel.update(oldInvestor);
        await transferOldProgress(oldInvestor.id, investorId);
      }
    }
  }

  const updatedInvestor = { ...investor, ...updatedInvestorDto };

  await investorModel.update(updatedInvestor);
};

const transferOldProgress = async (oldInvestorId: number, newInvestorId: number) => {
  await transferOldLoyaltyProgress(oldInvestorId, newInvestorId);

  // remove old tokens
  const twitterToken = await twitterTokenModel.getByInvestorId(oldInvestorId);
  if (twitterToken) await twitterTokenModel.delete(twitterToken);

  const discordToken = await discordTokenModel.getByInvestorId(oldInvestorId);
  if (discordToken) await discordTokenModel.delete(discordToken);

  const telegramUser = await telegramUserModel.getByInvestorId(oldInvestorId);
  if (telegramUser) await telegramUserModel.delete(telegramUser);
};

// const generateNonce = () => uuidv4();

// export const createInvestor = async (wallet: Investor['wallet']) => {
//   // TODO Need merge with authorization
//   const savedInvestor = new Investor();
//   savedInvestor.wallet = wallet.toLowerCase();
//   savedInvestor.nonce = generateNonce();
//   const investor = await getRepository(Investor).save(savedInvestor);
//   await createReferralInfo(investor.id);
//   await createTokensStorage(investor.id);
//   return investor;
// };

export const claimReferralTokens = async (investorId: Investor['id']) => {
  // TODO Need merge with authorization
  const referralInfo = await referralInfoModel.getByInvestorId(investorId);
  const tokenSotrage = await updateTokensStorage(investorId, referralInfo.availableToClaim);

  if (referralInfo.availableToClaim > 0) {
    await tokensStorageHistoryModel.updateTokensHistory(
      referralInfo.availableToClaim,
      tokenSotrage.id,
      TokensStorageHistoryTypes.referral,
    );
    referralInfo.availableToClaim = 0;
    await referralInfoModel.update(referralInfo);
  }
  const investor = await investorModel.getByInvestorIdOrFail(investorId);
  const tokensStorageHistory = await tokensStorageHistoryModel.getByTokenSotrageId(tokenSotrage.id);

  const levels = await investorLevelsRuleModel.getAll();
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

export const getInvestorReferralInfo = async (investorId: Investor['id']) => {
  const investor = await investorModel.getByInvestorIdOrFail(investorId);
  const levels = (await investorLevelsRuleModel.getAll()).map((level) => {
    return { tokensFrom: level.tokensFrom, name: level.name, number: level.number };
  });
  const nextRanks = (await referralRanksRuleModel.getAll())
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
