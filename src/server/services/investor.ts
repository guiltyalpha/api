import { getConfig } from '../config';
import { logger } from './logger';
import { isAddress } from 'web3-utils';
import { sign, verify } from 'jsonwebtoken';

import { NumberDictionary, starWars, uniqueNamesGenerator } from 'unique-names-generator';

import { Investor } from '../../db/entity/';
import {
  investorLevelsRuleModel,
  investorModel,
  tokensStorageModel,
  taskProgressModel,
  questCompletedOnChainTasksModel,
} from '../../db/models/';
import {
  ResponseInvestorAnalyticsInfoDto,
  ResponseInvestorProfileDto,
  UpdateInvestorDto,
} from '../types/dto/InvestorDto';

import { BadRequestError, BadRequestTypes } from '../errors';
import { phoneHider } from '../helpers';
import { confirmingVerificationCode } from './2fa';

import { TokensStorageHistoryTypes } from '../../shared/types/interfaces';
import { calculateActiveQuests, calculateTotalQuests } from './loyalty/loyaltyProject';
import { createReferralProfile, claimProfit, getReferralProfile, getReferrerCode } from './referral/referralProfile';

const { NEW_USER_DAYES_RANGE } = getConfig();

const $log = logger(__filename);

// TODO: I guess we can optimize DB query her
//  + currentLevel -> questProfit + referralProfit and handle this on the front-end side
export const getInvestorAnalyticsInfo = async (investorId: number): Promise<ResponseInvestorAnalyticsInfoDto> => {
  const investor = await investorModel.getInvestorAnalyticsInfo(investorId);
  const currentLevel = await getCurrentLevelByInvestor(investor);

  let referrerCode = null;
  try {
    referrerCode = await getReferrerCode(investor.id);
  } catch (e) {
    $log.error('Failed in getInvestorAnalyticsInfo.referrerCode => ', e);
  }

  return {
    analytics_id: investor.analytics_id,
    wallet: investor.wallet || null,
    currentLevel,
    activeQuests: calculateActiveQuests(investor.questProgresses),
    totalQuests: calculateTotalQuests(investor.questProgresses),
    investorCreatingTime: new Date(investor.createdAt).getTime(),
    investorId: investor.id,
    isReferral: !!referrerCode,
    username: investor.username,
    referrerCode: referrerCode || null,
  };
};

// TODO: I guess we can optimize DB query here as well
export const getInvestorProfileInfo = async (investorId: number): Promise<ResponseInvestorProfileDto> => {
  const investor = await investorModel.getInvestorProfileInfo(investorId);

  let referralInfo;
  try {
    referralInfo = await getReferralProfile(investorId);
  } catch (e) {
    $log.error('Failed on getInvestorProfileInfo.getReferralProfile => ', e);
  }

  let completedQuests: any[] = [];
  for (const tsh of investor.tokensStorage.tokensStorageHistory) {
    if (tsh.type === TokensStorageHistoryTypes.loyaltyProject) {
      if (tsh.loyaltyProject) {
        completedQuests.push({ profit: tsh.amount, title: tsh.loyaltyProject.projectName });
      }
    }
  }
  completedQuests = completedQuests.sort((a, b) => b.amount - a.amount);

  let completedTasks = (await taskProgressModel.getByInvestor(investorId)) || [];

  return {
    canBeReferral: canBeReferral(investor.createdAt),
    connectedAccounts: {
      twitter: investor.twitterTokens?.twitterUsername || null,
      discord: investor.discordTokens?.discordUsername || null,
      telegram: investor.telegramUser?.telegramUsername || null,
      email: investor.emailUser?.email || null,
    },
    referralInfo: referralInfo,
    questInfo: {
      questProfit: investor.tokensStorage.amount,
      completedQuests: completedQuests,
      completedTasksNumber: completedTasks.length,
    },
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

  const groupByRanks = groupByRank(investor.referralInfo.referrals);

  const referralIncomeByMonth = investor.referralInfo.referralInfoHistory.map((item) => {
    return { amount: item.amount, createdAt: item.createdAt };
  });

  return {
    referralIncomeByMonth: {
      averageByMonth:
        (referralIncomeByMonth.reduce((partialSum, rh) => partialSum + rh.amount, 0) / referralIncomeByMonth.length) |
        0,
      referralIncomeByMonth,
    },
    monthlyReferralVolume: {
      monthlyReferralVolume: investor.referralInfo.monthlyReferralVolume,
      currentProfit: investor.referralInfo.referralRanksRule?.profit || 0,
      monthlyGroupVolume: investor.referralInfo.groupVolume,
      referralTotal: investor.referralInfo.referrals.length,
      ranksTotal: Object.keys(groupByRanks).length,
      referralsByRanks: groupByRanks,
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
};

export const isReferral = (referralInfo: ReferralInfo) => {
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
  await createReferralProfile(investor.id);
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

export const claimReferralProfit = async (investorId: Investor['id']) => {
  await claimProfit(investorId);
  const referralProfile = await getReferralProfile(investorId);
  return { referralProfit: referralProfile.referralProfit };
};

export const getCurrentLevelByInvestor = async (investor: Investor) => {
  const levels = (await investorLevelsRuleModel.getAll()).map((level) => {
    return { tokensFrom: level.tokensFrom, name: level.name, number: level.number, avatar: level.avatar };
  });
  return defineCurrentLevel(levels, investor.tokensStorage.amount);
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

export const canBeReferral = (createdAt: Date) => {
  const investorCreatedWithDelay = new Date(
    new Date(createdAt).getTime() + (NEW_USER_DAYES_RANGE || 7) * 24 * 60 * 1000,
  );
  const today = new Date();
  // TODO: return referralInfo.referrals.length === 0 && !referralInfo.referrer;
  return investorCreatedWithDelay > today;
};

const defineCurrentLevel = (levels, tokenAmount: number) => {
  return levels[levels.findIndex((level) => level.tokensFrom > tokenAmount) - 1] || levels[levels.length - 1];
};
