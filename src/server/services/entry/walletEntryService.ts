import { walletUserModel } from '../../../db/models';
import { SocialConnectionError } from '../../errors';
import { WalletEntryDto } from '../../types/dto/entry/walletEntryDto';
import { EntryFlowEnum } from '../../types/interfaces';
import { createInvestor } from '../investor';
import { generateEntryResponse } from './jwt';
import { generate2FAEntryResponse } from './jwt';
import { verifyMessage } from 'ethers';

const SIGNED_MESSAGE = 'Sign this message to authenticate via your wallet';

const hideWallet = (wallet: string) => wallet.slice(0, 4) + '****' + wallet.slice(wallet.length - 4);

export const walletEntryService = async (walletEntryDto: WalletEntryDto) => {
  const signer = verifyMessage(SIGNED_MESSAGE, walletEntryDto.signature);

  if (signer !== walletEntryDto.address) throw new SocialConnectionError('Invalid signature', walletEntryDto.address);

  const existedWalletUser = await walletUserModel.getByWallet(walletEntryDto.address.toLowerCase());

  if (existedWalletUser) {
    if (!existedWalletUser.isAuth)
      throw new SocialConnectionError('Account already in use', hideWallet(walletEntryDto.address));
    else {
      if (existedWalletUser.investor.twoFactorAuth?.confirmed) {
        return generate2FAEntryResponse(
          existedWalletUser.investorId,
          hideWallet(existedWalletUser.address),
          existedWalletUser.investor.twoFactorAuth.phoneNumber,
        );
      }
      return generateEntryResponse(
        existedWalletUser.investorId,
        EntryFlowEnum.Login,
        hideWallet(existedWalletUser.address),
      );
    }
  }

  const investor = await createInvestor();
  const walletUser = await walletUserModel.createOrUpdate({
    address: walletEntryDto.address.toLowerCase(),
    investorId: investor.id,
    isAuth: true,
  });

  return generateEntryResponse(walletUser.investorId, EntryFlowEnum.Create, hideWallet(walletUser.address));
};
