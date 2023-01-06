import { adjectives, NumberDictionary, starWars, uniqueNamesGenerator } from 'unique-names-generator';
import { isAddress } from 'web3-utils';

import { discordTokenModel } from '../../db/models/discordTokenModel';
import { investorModel } from '../models/investorModel';
import { telegramUserModel } from '../models/telegramUserModel';
import { twitterTokenModel } from '../../db/models';
import { ResponseInvestorDto, UpdateInvestorDto } from '../types/dto/InvestorDto';
import { transferOldLoyaltyProgress, unDoneUnlimitedLoyaltyProgress } from './loyalty/loyaltyProjectProgress';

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

export const createInvestor = async () => {
  const username = await generateUniqueRandomUsername();
  return investorModel.create({ username });
};

export const deleteInvestor = async (investorId: number) => {
  const investor = await investorModel.getByInvestorIdOrFail(investorId);
  await unDoneUnlimitedLoyaltyProgress(investor.id);
  await investorModel.delete(investor);
};

const transferOldProgress = async (oldInvestorId: number, newInvestorId: number) => {
  await unDoneUnlimitedLoyaltyProgress(oldInvestorId);
  await transferOldLoyaltyProgress(oldInvestorId, newInvestorId);

  // remove old tokens
  const twitterToken = await twitterTokenModel.getByInvestorId(oldInvestorId);
  if (twitterToken) await twitterTokenModel.delete(twitterToken);

  const discordToken = await discordTokenModel.getByInvestorId(oldInvestorId);
  if (discordToken) await discordTokenModel.delete(discordToken);

  const telegramUser = await telegramUserModel.getByInvestorId(oldInvestorId);
  if (telegramUser) await telegramUserModel.delete(telegramUser);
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
