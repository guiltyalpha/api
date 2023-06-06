import { verifyMessage } from 'viem';
import { walletUserModel } from '../../../db/models';
import { SocialConnectionError } from '../../errors';
import { WalletEntryDto } from '../../types/dto/entry/walletEntryDto';
import { EntryFlowEnum } from '../../types/interfaces';
import { createInvestor } from '../investor';
import { generateEntryResponse } from './jwt';
import { generate2FAEntryResponse } from './jwt';

const SIGNED_MESSAGE = 'Sign this message to authenticate via your wallet';

export const walletEntryService = async (walletEntryDto: WalletEntryDto) => {
  const isValid = await verifyMessage({
    address: walletEntryDto.address as `0x${string}`,
    message: SIGNED_MESSAGE,
    signature: walletEntryDto.signature as `0x${string}`,
  });

  if (!isValid) throw new SocialConnectionError('Invalid signature', walletEntryDto.address);

  const existedWalletUser = await walletUserModel.getByWallet(walletEntryDto.address);

  if (existedWalletUser) {
    if (!existedWalletUser.isAuth) throw new SocialConnectionError('Account already in use', walletEntryDto.address);
    else {
      if (existedWalletUser.investor.twoFactorAuth?.confirmed) {
        return generate2FAEntryResponse(
          existedWalletUser.investorId,
          existedWalletUser.address,
          existedWalletUser.investor.twoFactorAuth.phoneNumber,
        );
      }
      return generateEntryResponse(existedWalletUser.investorId, EntryFlowEnum.Login, existedWalletUser.address);
    }
  }

  const investor = await createInvestor();
  const walletUser = await walletUserModel.createOrUpdate({
    address: walletEntryDto.address,
    investorId: investor.id,
    isAuth: true,
  });

  return generateEntryResponse(walletUser.investorId, EntryFlowEnum.Create, walletUser.address);
};
