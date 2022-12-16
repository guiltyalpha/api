import { isAddress } from 'web3-utils';

import { investorService } from '../../shared/services/investorService';
import { discordTokenService } from '../../shared/services/socials/discord';
import { telegramUserService } from '../../shared/services/socials/telegram';
import { twitterTokenService } from '../../shared/services/socials/twitter';
import { UpdateInvestorDto } from '../types/dto/InvestorDto';
import { transferOldLoyaltyProgress } from './loyalty/loyaltyProjectProgress';

export const getInvestorInfo = async (investorId: number) => {
  const investor = await investorService.getByInvestorIdOrFail(investorId, [
    'twitterUser',
    'discordUser',
    'googleUser',
  ]);

  return {
    investorId: investor.id,
    wallet: investor.wallet || null,
  };
};

export const updateInvestor = async (investorId: number, updatedInvestorDto: UpdateInvestorDto) => {
  const investor = await investorService.getByInvestorIdOrFail(investorId);

  if (updatedInvestorDto.wallet) {
    if (!isAddress(updatedInvestorDto.wallet)) throw new Error(`wallet: ${updatedInvestorDto.wallet} is wrong`);

    if (!investor.wallet) {
      // try to find old investor with same wallet
      const oldInvestor = await investorService.getByWallet(updatedInvestorDto.wallet);
      if (oldInvestor) await transferOldProgress(oldInvestor.id, investorId);
    }
  }

  const updatedInvestor = { ...investor, ...updatedInvestorDto };

  await investorService.update(updatedInvestor);
};

const transferOldProgress = async (oldInvestorId: number, newInvestorId: number) => {
  await transferOldLoyaltyProgress(oldInvestorId, newInvestorId);
  await twitterTokenService.transferByOldInvestorId(oldInvestorId, newInvestorId);
  await discordTokenService.transferByOldInvestorId(oldInvestorId, newInvestorId);
  await telegramUserService.transferByOldInvestorId(oldInvestorId, newInvestorId);
};
