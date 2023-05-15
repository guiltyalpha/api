import { getConfig } from '../config';
import { NumberDictionary, starWars, uniqueNamesGenerator } from 'unique-names-generator';
import { isAddress } from 'web3-utils';
import { Investor, ReferralInfo } from '../../db/entity/';
import { updateTokensStorage } from './tokenStorage';
import { telegramUserModel } from '../../db/models/telegramUserModel';
import {
  discordTokenModel,
  investorLevelsRuleModel,
  investorModel,
  referralInfoModel,
  referralRanksRuleModel,
  tokensStorageHistoryModel,
  tokensStorageModel,
} from '../../db/models/';

import { twitterTokenModel } from '../../db/models';
import {
  InvestorProfileReferralInfo,
  ReferralByRanksRule,
  ReferralRanksRule,
  ResponseInvestorDto,
  ResponseInvestorMetaInfoDto,
  ResponseInvestorProfileDto,
  ResponseInvestorReferralDto,
  UpdateInvestorDto,
} from '../types/dto/InvestorDto';
import { transferOldLoyaltyProgress } from './loyalty/loyaltyProjectProgress';

import { BadRequestError, BadRequestTypes } from '../errors';
import { phoneHider } from '../helpers/phoneHider';
import { confirmingVerificationCode } from './2fa';
import { sign, verify } from 'jsonwebtoken';
import { twitterApiService } from '../../shared/services/apis/twitter/twitterApiService';
import { discordApiService } from './apis/discordApiService';

import { calculateActiveQuests, calculateCountOfCompletedTasks, calculateTotalQuests } from './loyalty/loyaltyProject';
import { questCompletedOnChainTasksModel } from '../../db/models/questCompletedOnChainTasks.model';
import { logger } from './logger';
import { TokensStorageHistoryTypes } from '../../shared/types/interfaces';
import { referralInfoMock } from '../mocks/investor.mocks';

const { NEW_USER_DAYES_RANGE } = getConfig();

const $log = logger(__filename);

export const getInvestorInfo = async (investorId: number): Promise<ResponseInvestorDto> => {
  const investor = await investorModel.getFullInvestor(investorId);
  const referralInfo = await investorReferralInfoResponce(investor);

  const investorHasNotReferrals = isHasNoReferralsOrReferrer(investor.referralInfo);

  return {
    isAbilityToBeReferrer: isNewReferralInvestor(investor.createdAt) && investorHasNotReferrals,
    analytics_id: investor.analytics_id,
    referralInfo: referralInfo,
    wallet: investor.wallet || null,
    investorCreatingTime: new Date(investor.createdAt).getTime(),
    activeQuests: calculateActiveQuests(investor.questProgresses),
    security: {
      twoFactorAuth: !!investor.twoFactorAuth?.confirmed,
      phoneNumber: investor.twoFactorAuth?.confirmed ? phoneHider(investor.twoFactorAuth?.phoneNumber) : null,
    },
    username: investor.username || `default_${investor.id}`, // imposable for new users
    connectedAccounts: {
      twitter: investor.twitterTokens?.twitterUsername || null,
      discord: investor.discordTokens?.discordUsername || null,
      telegram: investor.telegramUser?.telegramUsername || null,
      email: investor.emailUser?.email || null,
    },
    isReferral: isReferal(investor.referralInfo),
    referralCode: investor.referralInfo.referrer?.code || null,
    investorId: investor.id,
    totalQuests: calculateTotalQuests(investor.questProgresses),
  };
};

export const getInvestorMetaInfo = async (investorId: number): Promise<ResponseInvestorMetaInfoDto> => {
  const investor = await investorModel.getInvestorMetaInfo(investorId);
  const currentLevel = await getCurrentLevelByInvestor(investor);

  return {
    analytics_id: investor.analytics_id,
    wallet: investor.wallet || null,
    investorCreatingTime: new Date(investor.createdAt).getTime(),
    activeQuests: calculateActiveQuests(investor.questProgresses),
    currentLevel,
    username: investor.username || `default_${investor.id}`, // imposable for new users
    isReferral: isReferal(investor.referralInfo),
    investorId: investor.id,
    totalQuests: calculateTotalQuests(investor.questProgresses),
    referralCode: investor.referralInfo.referrer?.code || null,
  };
};

export const getInvestorProfileInfo = async (investorId: number): Promise<ResponseInvestorProfileDto> => {
  const investor = await investorModel.getInvestorProfileInfo(investorId);
  const referralInfo = await getInvestorProfileReferralInfo(investor);

  const investorHasNotReferrals = isHasNoReferralsOrReferrer(investor.referralInfo);

  return {
    isAbilityToBeReferrer: isNewReferralInvestor(investor.createdAt) && investorHasNotReferrals,
    connectedAccounts: {
      twitter: investor.twitterTokens?.twitterUsername || null,
      discord: investor.discordTokens?.discordUsername || null,
      telegram: investor.telegramUser?.telegramUsername || null,
      email: investor.emailUser?.email || null,
    },
    referralCode: investor.referralInfo.referrer?.code || null,
    referralInfo: referralInfo,
    security: {
      twoFactorAuth: !!investor.twoFactorAuth?.confirmed,
      phoneNumber: investor.twoFactorAuth?.confirmed ? phoneHider(investor.twoFactorAuth?.phoneNumber) : null,
    },
  };
};

export const getInvestorReferralInfo = async (investorId): Promise<ResponseInvestorReferralDto> => {
  const investor = await investorModel.getInvestorReferralInfo(investorId);
  const allRanks = await referralRanksRuleModel.getAll();
  const currentRule = investor.referralInfo.referralRanksRule ? investor.referralInfo.referralRanksRule : allRanks[0];

  const nextRanks = defineNextRanks(allRanks, currentRule.tokensFrom);

  const gropByRanks = gropByRank(investor.referralInfo.referrals);

  const referralIncomeByMounth = investor.referralInfo.referralInfoHistory.map((item) => {
    return { amount: item.amount, createdAt: item.createdAt };
  });

  const response = {
    referralIncomeByMounth: {
      avarageByMounth:
        (referralIncomeByMounth.reduce((partialSum, rh) => partialSum + rh.amount, 0) / referralIncomeByMounth.length) |
        0,
      referralIncomeByMounth,
    },
    monthlyReferralVolume: {
      monthlyReferralVolume: investor.referralInfo.monthlyReferralVolume,
      currentProfit: investor.referralInfo.referralRanksRule?.profit || 0,
      monthlyGroupVolume: investor.referralInfo.groupVolume,
      referralTotal: investor.referralInfo.referrals.length,
      ranksTotal: Object.keys(gropByRanks).length,
      referralsByRanks: gropByRanks,
    },
    currentReferralRank: {
      nextRanks,
      allRanks,
      referralRankReachedVolume: investor.referralInfo.referralRankReachedVolume,
      currentRank: formatCurrentRank(currentRule),
      volumeForNextRank: nextRanks[0] ? nextRanks[0].tokensFrom - investor.referralInfo.referralRankReachedVolume : 0,
    },
    code: investor.referralInfo.code,
  };
  return response;
};

export const isReferal = (referralInfo: ReferralInfo) => {
  return !!referralInfo.referrer;
};

export const updateInvestor = async (investorId: number, updatedInvestorDto: UpdateInvestorDto) => {
  const investor = await investorModel.getByInvestorIdOrFail(investorId);

  if (updatedInvestorDto.username) {
    const usernameIsUnique = await isUsernameUnique(updatedInvestorDto.username);
    if (!usernameIsUnique) throw new BadRequestError(BadRequestTypes.EmailAlreadyExist);
  }

  if (updatedInvestorDto.wallet) {
    if (!isAddress(updatedInvestorDto.wallet)) throw new BadRequestError(BadRequestTypes.WrongWallet);

    const storedInvestor = await investorModel.getByWallet(updatedInvestorDto.wallet);
    if (investor.username && storedInvestor?.username) throw new BadRequestError(BadRequestTypes.WalletAlreadyUsed);

    if (investor.username && !investor.wallet && storedInvestor && !storedInvestor.username) {
      storedInvestor.wallet = null;
      await investorModel.update(storedInvestor);
      await transferOldProgress(storedInvestor, investor);
    }

    updatedInvestorDto.wallet = updatedInvestorDto.wallet.toLowerCase();
  } else if (investor.wallet && !updatedInvestorDto.wallet) {
    try {
      await questCompletedOnChainTasksModel.removeProgress(investor.wallet);
    } catch (e) {
      $log.error(e, 'Failed in questCompletedOnChainTasksModel.removeProgress');
    }
  }

  const updatedInvestor = { ...investor, ...updatedInvestorDto };

  await investorModel.update(updatedInvestor);
};

export const createInvestor = async () => {
  const username = await generateUniqueRandomUsername();
  const investor = await investorModel.create({ username });
  const initRank = await referralRanksRuleModel.getInitRank();
  await referralInfoModel.create(investor.id, initRank);
  await tokensStorageModel.create(investor.id);
  return investor;
};

export const deleteInvestor = async (investorId: number, deleteToken: string | undefined) => {
  const investor = await investorModel.getByInvestorIdOrFailWithRelations(investorId, ['twoFactorAuth']);
  if (investor.twoFactorAuth?.confirmed) {
    if (!deleteToken) {
      throw new BadRequestError(BadRequestTypes.UserHasTwoFactorAuth);
    }
    try {
      const { investorId: decryptedInvestorId } = verify(
        deleteToken,
        `remove_${investor.twoFactorAuth.phoneNumber}`,
      ) as {
        investorId: number;
      };
      if (decryptedInvestorId !== investor.id) throw new BadRequestError(BadRequestTypes.WrongDeleteToken);
    } catch (error) {
      throw new BadRequestError(BadRequestTypes.WrongDeleteToken);
    }
  }
  await investorModel.delete(investor);
};

export const deletingInvestorWith2FA = async (investorId: number, code: string) => {
  const investor = await investorModel.getByInvestorIdOrFailWithRelations(investorId, ['twoFactorAuth']);
  if (!investor.twoFactorAuth?.confirmed) throw new BadRequestError(BadRequestTypes.UserHasNotTwoFactorAuth);

  const isCodeValid = await confirmingVerificationCode(investorId, code);
  if (!isCodeValid) throw new BadRequestError(BadRequestTypes.CodeIsNotValid);
  return {
    deleteToken: sign({ investorId }, `remove_${investor.twoFactorAuth.phoneNumber}`, { expiresIn: '60m' }),
  };
};

const transferOldProgress = async (oldInvestor: Investor, newInvestor: Investor) => {
  await transferOldLoyaltyProgress(oldInvestor, newInvestor);

  // move or remove old tokens
  await moveOrRemoveTwitterOldToken(oldInvestor, newInvestor);
  await moveOrRemoveDiscordOldToken(oldInvestor, newInvestor);
  await moveOrRemoveTelegramOldToken(oldInvestor, newInvestor);
};

const moveOrRemoveTwitterOldToken = async (oldInvestor: Investor, newInvestor: Investor) => {
  const oldTwitterToken = await twitterTokenModel.getByInvestorId(oldInvestor.id);
  if (oldTwitterToken) {
    const thisInvestorTwitterToken = await twitterTokenModel.getByInvestorId(newInvestor.id);

    if (thisInvestorTwitterToken) {
      await twitterTokenModel.delete(oldTwitterToken);
      return;
    }

    const username = await twitterApiService.fetchUsernameByTwitterId(oldTwitterToken.twitterId);
    oldTwitterToken.investor = newInvestor;
    oldTwitterToken.twitterUsername = username;

    await twitterTokenModel.update(oldTwitterToken);
  }
};

const moveOrRemoveDiscordOldToken = async (oldInvestor: Investor, newInvestor: Investor) => {
  const oldDiscordToken = await discordTokenModel.getByInvestorId(oldInvestor.id);
  if (oldDiscordToken) {
    const thisInvestorDiscordToken = await discordTokenModel.getByInvestorId(newInvestor.id);

    if (thisInvestorDiscordToken) {
      await discordTokenModel.delete(oldDiscordToken);
      return;
    }

    const { username } = await discordApiService.fetchUserInfo(oldDiscordToken.accessToken);
    oldDiscordToken.investor = newInvestor;
    oldDiscordToken.discordUsername = username;

    await discordTokenModel.update(oldDiscordToken);
  }
};

const moveOrRemoveTelegramOldToken = async (oldInvestor: Investor, newInvestor: Investor) => {
  const oldTelegramToken = await telegramUserModel.getByInvestorId(oldInvestor.id);
  if (oldTelegramToken) {
    const thisInvestorTelegramToken = await telegramUserModel.getByInvestorId(newInvestor.id);

    if (thisInvestorTelegramToken) {
      await telegramUserModel.delete(oldTelegramToken);
      return;
    }

    oldTelegramToken.investor = newInvestor;

    await telegramUserModel.update(oldTelegramToken);
  }
};

export const claimReferralTokens = async (investorId: Investor['id']) => {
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
  const tokensStorageHistory = await tokensStorageHistoryModel.getByTokenSotrageId(tokenSotrage.id);

  const levels = await investorLevelsRuleModel.getAll();

  const response = {
    alphaGuiltyIncome: {
      totalTokens: tokenSotrage.amount,
      currentLevel: defineCurrentLevel(levels, tokenSotrage.amount),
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

const investorReferralInfoResponce = async (investor: Investor) => {
  const levels = (await investorLevelsRuleModel.getAll()).map((level) => {
    return { tokensFrom: level.tokensFrom, name: level.name, number: level.number, avatar: level.avatar };
  });

  const alphaLoyalty = investor.tokensStorage.tokensStorageHistory.reduce((previousValue, tsh) => {
    if (tsh.type === TokensStorageHistoryTypes.loyaltyProject) {
      previousValue += tsh.amount;
    }
    return previousValue;
  }, 0);

  let loyaltyProjects: any[] = [];
  for (const tsh of investor.tokensStorage.tokensStorageHistory) {
    if (tsh.type === TokensStorageHistoryTypes.loyaltyProject) {
      let loyaltyProjectsName = '';
      if (tsh.loyaltyProject) {
        loyaltyProjectsName = tsh.loyaltyProject.projectName;
      }
      loyaltyProjects.push({ amount: tsh.amount, loyaltyProjectsName });
    }
  }
  loyaltyProjects = loyaltyProjects.sort((a, b) => b.amount - a.amount).slice(0, 3);

  const response = {
    ...referralInfoMock,
    code: investor.referralInfo.code,
    alphaGuiltyIncome: {
      totalTokens: investor.tokensStorage.amount,
      currentLevel: defineCurrentLevel(levels, investor.tokensStorage.amount),
      levels,
      namedLevels: getNamedLevels(levels),
      referralIncome: investor.tokensStorage.tokensStorageHistory
        .filter((tsh) => tsh.type === TokensStorageHistoryTypes.referral)
        .reduce((previousValue, tsh) => previousValue + tsh.amount, 0),
      alphaLoyalty,
    },
    alphaLoyaltyIncome: {
      alphaLoyalty,
      totalProjects: investor.questProgresses.length,
      totalTasks: investor.questProgresses.reduce(
        (previousValue, questProgress) => previousValue + calculateCountOfCompletedTasks(questProgress),
        0,
      ),
      loyaltyProjects: loyaltyProjects,
    },
    // referralIncomeByMounth: {
    //   avarageByMounth:
    //     (referralIncomeByMounth.reduce((partialSum, rh) => partialSum + rh.amount, 0) / referralIncomeByMounth.length) |
    //     0,
    //   referralIncomeByMounth,
    // },
    availableReferralIncome: {
      availableToClaim: investor.referralInfo.availableToClaim,
      referralIncomesLastMounth: 0,
    },
    // currentReferralRank: {
    //   nextRanks,
    //   allRanks,
    //   referralRankReachedVolume: investor.referralInfo.referralRankReachedVolume,
    //   currentRank: formatCurrentRank(currentRule),
    //   volumeForNextRank: nextRanks[0] ? nextRanks[0].tokensFrom - investor.referralInfo.referralRankReachedVolume : 0,
    // },
    // monthlyReferralVolume: {
    //   monthlyReferralVolume: investor.referralInfo.monthlyReferralVolume,
    //   currentProfit: investor.referralInfo.referralRanksRule?.profit || 0,
    //   monthlyGroupVolume: investor.referralInfo.groupVolume,
    //   referralTotal: investor.referralInfo.referrals.length,
    //   ranksTotal: Object.keys(gropByRanks).length,
    //   referralsByRanks: gropByRanks,
    // },
  };
  return response;
};

export const getInvestorProfileReferralInfo = async (investor: Investor): Promise<InvestorProfileReferralInfo> => {
  const levels = (await investorLevelsRuleModel.getAll()).map((level) => {
    return { tokensFrom: level.tokensFrom, name: level.name, number: level.number, avatar: level.avatar };
  });

  const alphaLoyalty = investor.tokensStorage.tokensStorageHistory.reduce((previousValue, tsh) => {
    if (tsh.type === TokensStorageHistoryTypes.loyaltyProject) {
      previousValue += tsh.amount;
    }
    return previousValue;
  }, 0);

  let loyaltyProjects: any[] = [];
  for (const tsh of investor.tokensStorage.tokensStorageHistory) {
    if (tsh.type === TokensStorageHistoryTypes.loyaltyProject) {
      let loyaltyProjectsName = '';
      if (tsh.loyaltyProject) {
        loyaltyProjectsName = tsh.loyaltyProject.projectName;
      }
      loyaltyProjects.push({ amount: tsh.amount, loyaltyProjectsName });
    }
  }
  loyaltyProjects = loyaltyProjects.sort((a, b) => b.amount - a.amount).slice(0, 3);

  const referralIncomeByMounth = (investor.referralInfo.referralInfoHistory ?? []).map((item) => {
    return { amount: item.amount, createdAt: item.createdAt };
  });

  const response = {
    alphaGuiltyIncome: {
      totalTokens: investor.tokensStorage.amount,
      currentLevel: defineCurrentLevel(levels, investor.tokensStorage.amount),
      levels,
      namedLevels: getNamedLevels(levels),
      referralIncome: investor.tokensStorage.tokensStorageHistory.reduce((previousValue, tsh) => {
        if (tsh.type === TokensStorageHistoryTypes.referral) {
          previousValue += tsh.amount;
        }
        return previousValue;
      }, 0),
      alphaLoyalty,
    },
    alphaLoyaltyIncome: {
      alphaLoyalty,
      totalProjects: investor.questProgresses.length,
      totalTasks: investor.questProgresses.reduce(
        (previousValue, questProgress) => previousValue + calculateCountOfCompletedTasks(questProgress),
        0,
      ),
      loyaltyProjects: loyaltyProjects,
    },
    availableReferralIncome: {
      availableToClaim: investor.referralInfo.availableToClaim,
      referralIncomesLastMounth:
        referralIncomeByMounth.length > 0 ? referralIncomeByMounth[referralIncomeByMounth.length - 1].amount : 0,
    },
    code: investor.referralInfo.code,
  };
  return response;
};

export const getCurrentLevelByInvestor = async (investor: Investor) => {
  const levels = (await investorLevelsRuleModel.getAll()).map((level) => {
    return { tokensFrom: level.tokensFrom, name: level.name, number: level.number, avatar: level.avatar };
  });
  return defineCurrentLevel(levels, investor.tokensStorage.amount);
};

const gropByRank = (referrals: ReferralInfo[]) => {
  const ranks: ReferralByRanksRule[] = [];
  referrals.forEach(function (referral) {
    if (referral.referralRanksRule) {
      const rankIndex = ranks.findIndex((rank) => {
        return rank.name == referral.referralRanksRule?.name;
      });
      if (rankIndex > -1) {
        console.log('ranks[rankIndex].gropVolume', ranks[rankIndex].gropVolume);
        console.log('referral.groupVolume', referral.groupVolume);
        console.log('referral.personalVolume', referral.personalVolume);
        ranks[rankIndex].total += 1;
        ranks[rankIndex].gropVolume = Number(
          (ranks[rankIndex].gropVolume + referral.groupVolume + referral.personalVolume).toFixed(2),
        );
      } else {
        ranks.push({
          name: referral.referralRanksRule.name,
          total: 1,
          gropVolume: (referral.groupVolume + referral.personalVolume) | 0,
        });
      }
    }
    console.log('ranks', ranks);
  });

  return ranks;
};

const formatCurrentRank = (referralRanksRule: ReferralRanksRule) => {
  const currentRank = {
    tokensFrom: referralRanksRule.tokensFrom,
    name: referralRanksRule.name,
    profit: referralRanksRule.profit,
  };

  return currentRank;
};

const defineNextRanks = (allRanks: ReferralRanksRule[], tokensFrom?: any) => {
  const nextRanks = allRanks.reduce((acc, rank) => {
    if (rank.tokensFrom > tokensFrom && acc.length < 3) {
      acc.push({ tokensFrom: rank.tokensFrom, name: rank.name, profit: rank.profit });
    }
    return acc;
  }, [] as ReferralRanksRule[]);
  return nextRanks;
};

const generateUniqueRandomUsername = async () => {
  let isGenerated = false;
  let name: string;
  do {
    const numberDictionary = NumberDictionary.generate({ min: 10, max: 9999 });
    name = uniqueNamesGenerator({
      dictionaries: [starWars, numberDictionary],
      separator: '_',
    });
    const uniqueName = await isUsernameUnique(name);
    if (uniqueName) isGenerated = true;
  } while (!isGenerated);

  return name;
};

const isUsernameUnique = async (username: string) => {
  const record = await investorModel.getByUsername(username);
  return !record;
};

export const isNewReferralInvestor = (createdAt: Date) => {
  const investorCreatedWithDelay = new Date(
    new Date(createdAt).getTime() + (NEW_USER_DAYES_RANGE || 7) * 24 * 60 * 1000,
  );
  const today = new Date();
  return investorCreatedWithDelay > today;
};

const isHasNoReferralsOrReferrer = (referralInfo: ReferralInfo) => {
  return referralInfo.referrals.length === 0 && !referralInfo.referrer;
};

const getNamedLevels = (levels) => {
  const namedLevels = [
    {
      name: levels[0].name,
      tokensFrom: levels[0].tokensFrom,
      place: `${levels[0].number}`,
      avatar: levels[0].avatar,
    },
  ];

  let lastPlace = levels[0].number;
  levels.forEach((level, index) => {
    if (level.name != namedLevels[namedLevels.length - 1].name) {
      if (levels[index - 1].number != lastPlace) {
        namedLevels[namedLevels.length - 1].place = `${namedLevels[namedLevels.length - 1].place}-${
          levels[index - 1].number
        }`;
      }
      lastPlace = level.number;
      namedLevels.push({
        name: level.name,
        tokensFrom: level.tokensFrom,
        place: `${level.number}`,
        avatar: level.avatar,
      });
    }
  });
  namedLevels[namedLevels.length - 1].place = `${namedLevels[namedLevels.length - 1].place}-${
    levels[levels.length - 1].number
  }`;
  return namedLevels;
};

const defineCurrentLevel = (levels, tokenAmount: number) => {
  return levels[levels.findIndex((level) => level.tokensFrom > tokenAmount) - 1] || levels[levels.length - 1];
};
