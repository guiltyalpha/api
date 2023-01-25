import { getConfig } from '../config';

const { NEW_USER_DAYES_RANGE } = getConfig();

import { adjectives, NumberDictionary, starWars, uniqueNamesGenerator } from 'unique-names-generator';
import { isAddress } from 'web3-utils';

import { Investor } from '../../db/entity/';
import { updateTokensStorage } from './tokenStorage';
import { discordTokenModel } from '../../db/models/discordTokenModel';
import { investorModel } from '../../db/models/investorModel';
import { referralInfoModel } from '../../db/models/referralInfoModel';
import { telegramUserModel } from '../models/telegramUserModel';
import { tokensStorageHistoryModel } from '../../db/models/tokensStorageHistoryModel';
import { investorLevelsRuleModel } from '../../db/models/investorLevelsRuleModel';
import { referralRanksRuleModel } from '../../db/models/referralRanksRuleModel';
import { tokensStorageModel } from '../../db/models/tokensStorageModel';

import { twitterTokenModel } from '../../db/models';
import {
  ResponseInvestorDto,
  UpdateInvestorDto,
  ReferralRanksRule,
  ReferralByRanksRule,
} from '../types/dto/InvestorDto';
import { transferOldLoyaltyProgress } from './loyalty/loyaltyProjectProgress';

import { BadRequestError, BadRequestTypes } from '../../shared/errors/BadRequestError';
import { TokensStorageHistoryTypes } from '../../shared/types/interfaces';
import { phoneHider } from '../helpers/phoneHider';
import { confirmingVerificationCode } from './2fa';
import { sign, verify } from 'jsonwebtoken';
import { twitterApiService } from '../../shared/services/apis/twitter/twitterApiService';
import { discordApiService } from '../../shared/services/apis/discordApiService';

export const getInvestorInfo = async (investorId: number): Promise<ResponseInvestorDto> => {
  const investor = await investorModel.getFullInvestor(investorId);
  const referralInfo = await investorReferralInfoResponce(investor);

  const investorHasNotReferrals = !(await isHasReferrals(investor.id));

  return {
    isAbilityToBeReferrer: isNewReferralInvestor(investor.createdAt) && investorHasNotReferrals,
    referralInfo: referralInfo,
    wallet: investor.wallet || null,
    security: {
      twoFactorAuth: !!investor.twoFactorAuth?.confirmed,
      phoneNumber: investor.twoFactorAuth?.confirmed ? phoneHider(investor.twoFactorAuth?.phoneNumber) : null,
    },
    username: investor.username || `default_${investor.id}`, // imposable for new users
    connectedAccounts: {
      twitter: investor.twitterTokens?.twitterUsername || null,
      discord: investor.discordTokens?.discordUsername || null,
      telegram: investor.telegramUser?.telegramUsername || null,
    },
  };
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
      await transferOldProgress(storedInvestor.id, investorId);
    }

    updatedInvestorDto.wallet = updatedInvestorDto.wallet.toLowerCase();
  }

  const updatedInvestor = { ...investor, ...updatedInvestorDto };

  await investorModel.update(updatedInvestor);
};

export const createInvestor = async () => {
  const username = await generateUniqueRandomUsername();
  const investor = await investorModel.create({ username });
  await referralInfoModel.create(investor.id);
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

const transferOldProgress = async (oldInvestorId: number, newInvestorId: number) => {
  await transferOldLoyaltyProgress(oldInvestorId, newInvestorId);

  // move or remove old tokens
  await moveOrRemoveTwitterOldToken(oldInvestorId, newInvestorId);
  await moveOrRemoveDiscordOldToken(oldInvestorId, newInvestorId);
  await moveOrRemoveTelegramOldToken(oldInvestorId, newInvestorId);
};

const moveOrRemoveTwitterOldToken = async (oldInvestorId: number, newInvestorId: number) => {
  const oldTwitterToken = await twitterTokenModel.getByInvestorId(oldInvestorId);
  if (oldTwitterToken) {
    const thisInvestorTwitterToken = await twitterTokenModel.getByInvestorId(newInvestorId);

    if (thisInvestorTwitterToken) {
      await twitterTokenModel.delete(oldTwitterToken);
      return;
    }

    const username = await twitterApiService.fetchUsernameByTwitterId(oldTwitterToken.twitterId);
    oldTwitterToken.investorId = newInvestorId;
    oldTwitterToken.twitterUsername = username;

    await twitterTokenModel.update(oldTwitterToken);
  }
};

const moveOrRemoveDiscordOldToken = async (oldInvestorId: number, newInvestorId: number) => {
  const oldDiscordToken = await discordTokenModel.getByInvestorId(oldInvestorId);
  if (oldDiscordToken) {
    const thisInvestorDiscordToken = await discordTokenModel.getByInvestorId(newInvestorId);

    if (thisInvestorDiscordToken) {
      await discordTokenModel.delete(oldDiscordToken);
      return;
    }

    const { username } = await discordApiService.fetchUserInfo(oldDiscordToken.accessToken);
    oldDiscordToken.investorId = newInvestorId;
    oldDiscordToken.discordUsername = username;

    await discordTokenModel.updateById(oldDiscordToken, newInvestorId);
  }
};

const moveOrRemoveTelegramOldToken = async (oldInvestorId: number, newInvestorId: number) => {
  const oldTelegramToken = await telegramUserModel.getByInvestorId(oldInvestorId);
  if (oldTelegramToken) {
    const thisInvestorTelegramToken = await telegramUserModel.getByInvestorId(newInvestorId);

    if (thisInvestorTelegramToken) {
      await telegramUserModel.delete(oldTelegramToken);
      return;
    }

    oldTelegramToken.investorId = newInvestorId;

    await telegramUserModel.update(oldTelegramToken);
  }
};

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

const investorReferralInfoResponce = async (investor: Investor) => {
  const levels = (await investorLevelsRuleModel.getAll()).map((level) => {
    return { tokensFrom: level.tokensFrom, name: level.name, number: level.number, avatar: level.avatar };
  });

  const currentLevel = levels[levels.findIndex((level) => level.tokensFrom > investor.tokensStorage.amount) - 1];
  const allRanks = await referralRanksRuleModel.getAll();

  const nextRanks = defineNextRanks(allRanks, investor.referralInfo.referralRanksRule?.tokensFrom);

  const gropByRanks = gropByRank(investor.referralInfo.referrals);

  const alphaLoyalty = investor.tokensStorage.tokensStorageHistory
    .filter((tsh) => tsh.type === TokensStorageHistoryTypes.loyaltyProject)
    .reduce((previousValue, tsh) => previousValue + tsh.amount, 0);

  const referralIncomeByMounth = investor.referralInfo.referralInfoHistory.map((item) => {
    return { amount: item.amount, createdAt: item.createdAt };
  });

  const loyaltyProjects = investor.tokensStorage.tokensStorageHistory
    .filter((tsh) => tsh.type === TokensStorageHistoryTypes.loyaltyProject)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3)
    .map((tsh) => {
      let loyaltyProjectsName = '';
      if (tsh.loyaltyProject) {
        loyaltyProjectsName = tsh.loyaltyProject.projectName;
      }
      return { amount: tsh.amount, loyaltyProjectsName };
    });

  const response = {
    code: investor.referralInfo.code,
    alphaGultyIncome: {
      totalTokens: investor.tokensStorage.amount,
      currentLevel,
      levels,
      namedLevels: getNamedLevels(levels),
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
      loyaltyProjects: loyaltyProjects,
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
        referralIncomeByMounth.length > 0 ? referralIncomeByMounth[referralIncomeByMounth.length - 1].amount : 0,
    },
    currentReferralRank: {
      nextRanks,
      allRanks,
      referralRankReachedVolume: investor.referralInfo.referralRankReachedVolume,
      currentRank: defineCurrentRank(investor.referralInfo.referralRanksRule),
      volumeForNextRank: nextRanks[0] ? nextRanks[0].tokensFrom - investor.referralInfo.referralRankReachedVolume : 0,
    },
    monthlyReferralVolume: {
      monthlyReferralVolume: investor.referralInfo.monthlyReferralVolume,
      currentProfit: investor.referralInfo.referralRanksRule?.profit || 0,
      monthlyGroupVolume: investor.referralInfo.groupVolume,
      referralTotal: investor.referralInfo.referrals.length,
      ranksTotal: Object.keys(gropByRanks).length,
      referralsByRanks: gropByRank(investor.referralInfo.referrals),
    },
  };
  return response;
};

const gropByRank = (referrals) => {
  const ranks: ReferralByRanksRule[] = [];

  referrals.forEach(function (referral) {
    if (referral.referralRanksRule) {
      const rankIndex = ranks.findIndex((rank) => {
        return rank.name == referral.referralRanksRule.name;
      });

      if (rankIndex > 0) {
        ranks[rankIndex].total += 1;
        ranks[rankIndex].gropVolume = Number(
          (ranks[rankIndex].gropVolume + referral.groupVolume + referral.personalVolum).toFixed(2),
        );
      } else {
        ranks.push({
          name: referral.referralRanksRule.name,
          total: 1,
          gropVolume: referral.groupVolume + referral.personalVolume,
        });
      }
    }
  });
  return ranks;
};

const defineCurrentRank = (referralRanksRule) => {
  let currentRank = {} as ReferralRanksRule;

  if (referralRanksRule) {
    currentRank = {
      tokensFrom: referralRanksRule.tokensFrom,
      name: referralRanksRule.name,
      profit: referralRanksRule.profit,
    };
  }
  return currentRank;
};

const defineNextRanks = (allRanks: ReferralRanksRule[], tokensFrom?: any) => {
  let nextRanks = [] as ReferralRanksRule[];
  nextRanks = allRanks.map((rank) => {
    return { tokensFrom: rank.tokensFrom, name: rank.name, profit: rank.profit };
  });
  nextRanks = tokensFrom ? nextRanks.filter((rank) => rank.tokensFrom > tokensFrom) : nextRanks;
  return nextRanks.slice(0, 3);
};

const generateUniqueRandomUsername = async () => {
  let isGenerated = false;
  let name: string;
  do {
    const numberDictionary = NumberDictionary.generate({ min: 10, max: 9999 });
    name = uniqueNamesGenerator({
      dictionaries: [adjectives, starWars, numberDictionary],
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

const isHasReferrals = async (investorId: number) => {
  const referrals = await referralInfoModel.getByInvestorId(investorId);
  if (!referrals.referrals) return false;
  return referrals.referrals.length > 0;
};

const getNamedLevels = (levels) => {
  const namedLevels = [
    {
      name: levels[0].name,
      tokensFrom: levels[0].tokensFrom,
      place: `${levels[0].number}`,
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
      });
    }
  });
  return namedLevels;
};
