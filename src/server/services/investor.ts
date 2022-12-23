import { isAddress } from 'web3-utils';

import { investorService } from '../../shared/services/investorService';
import { discordTokenService } from '../../shared/services/socials/discord';
import { telegramUserService } from '../../shared/services/socials/telegram';
import { twitterTokenService } from '../../shared/services/socials/twitter';
import { ResponseInvestorDto, UpdateInvestorDto } from '../types/dto/InvestorDto';
import { transferOldLoyaltyProgress } from './loyalty/loyaltyProjectProgress';

export const getInvestorInfo = async (investorId: number): Promise<ResponseInvestorDto> => {
  const investorData = await investorService.getByInvestorForResponse(investorId);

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
  const investor = await investorService.getByInvestorIdOrFail(investorId);

  if (updatedInvestorDto.wallet) {
    if (!isAddress(updatedInvestorDto.wallet)) throw new Error(`wallet: ${updatedInvestorDto.wallet} is wrong`);

    if (!investor.wallet) {
      // try to find old investor with same wallet
      const oldInvestor = await investorService.getByWallet(updatedInvestorDto.wallet);
      if (oldInvestor) {
        oldInvestor.wallet = null;
        await investorService.update(oldInvestor);
        await transferOldProgress(oldInvestor.id, investorId);
      }
    }
  }

  const updatedInvestor = { ...investor, ...updatedInvestorDto };

  await investorService.update(updatedInvestor);
};

const transferOldProgress = async (oldInvestorId: number, newInvestorId: number) => {
  await transferOldLoyaltyProgress(oldInvestorId, newInvestorId);

  // remove old tokens
  const twitterToken = await twitterTokenService.getByInvestorId(oldInvestorId);
  if (twitterToken) await twitterTokenService.delete(twitterToken);

  const discordToken = await discordTokenService.getByInvestorId(oldInvestorId);
  if (discordToken) await discordTokenService.delete(discordToken);

  const telegramUser = await telegramUserService.getByInvestorId(oldInvestorId);
  if (telegramUser) await telegramUserService.delete(telegramUser);
};
