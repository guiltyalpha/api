import { walletUserModel } from '../../../db/models';
import { ConflictError, ConflictErrorKeys, UnauthorizedError, UnauthorizedErrorKeys } from '../../errors';
import { hideWallet } from '../../helpers';
import { WalletEntryDto } from '../../../db/types/interfaces/entry/walletEntryDto';
import { EntryFlowEnum } from '../../../db/types/interfaces/interface-index';
import { createInvestor } from '../investor';
import { generateEntryResponse } from './jwt';
import { generate2FAEntryResponse } from './jwt';
import { verifyMessage } from 'ethers';

const SIGNED_MESSAGE = 'Sign this message to authenticate via your wallet';

export const walletEntryService = async (walletEntryDto: WalletEntryDto) => {
  const signer = verifyMessage(SIGNED_MESSAGE, walletEntryDto.signature);

  if (signer !== walletEntryDto.address)
    throw new UnauthorizedError(UnauthorizedErrorKeys.InvalidSignature, walletEntryDto.address);

  const existedWalletUser = await walletUserModel.getByWallet(walletEntryDto.address.toLowerCase());

  if (existedWalletUser) {
    if (!existedWalletUser.isAuth)
      throw new ConflictError(ConflictErrorKeys.AccountAlreadyExists, hideWallet(walletEntryDto.address));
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
  const walletUser = await walletUserModel.create({
    address: walletEntryDto.address.toLowerCase(),
    investorId: investor.id,
    isAuth: true,
  });

  return generateEntryResponse(walletUser.investorId, EntryFlowEnum.Create, hideWallet(walletUser.address));
};
