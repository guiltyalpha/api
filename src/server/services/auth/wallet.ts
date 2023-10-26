import { investorModel, taskProgressModel, walletUserModel } from '../../../db/models';
import { LoyaltyTaskType } from '../../../db/types/interfaces/loyalty';
import { In, Raw } from 'typeorm';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { BadRequestError, BadRequestErrorKeys } from '../../errors';
import { Investor } from '../../../db/entity';
import { UpdateInvestorDto } from '../../../db/types/interfaces/InvestorDto';
import { isUsernameUnique, updateInvestorWallet } from '../investor';
import { countLoginConnections } from '.';

export const connectWallet = async (updatedInvestorDto: UpdateInvestorDto, investorId: number) => {
  const investor = await investorModel.getByInvestorIdOrFail(investorId);

  if (updatedInvestorDto.username) {
    const usernameIsUnique = await isUsernameUnique(updatedInvestorDto.username);
    if (!usernameIsUnique) throw new BadRequestError(BadRequestErrorKeys.EmailAlreadyExist);
  }

  const walletUser = await updateInvestorWallet({
    wallet: updatedInvestorDto.wallet ? updatedInvestorDto.wallet?.toLocaleLowerCase() : updatedInvestorDto.wallet,
    signature: updatedInvestorDto.signature,
    investor,
  });

  const updatedInvestor: Investor = {
    ...investor,
    username: updatedInvestorDto.username || investor.username,
    walletUser,
  } as Investor;

  await investorModel.update(updatedInvestor);
};

export const walletDisconnectUserService = async (investorId: number) => {
  const countConnections = await countLoginConnections(investorId);
  if (countConnections === 1) {
    throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'You cannot disable the only login method');
  }
  const walletUser = await walletUserModel.getByInvestorId(investorId);

  if (!walletUser) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound, 'User does not have wallet');
  }

  const taskProgresses = await taskProgressModel.getByConditionsWithRelations(
    {
      investorId,
      loyaltyTask: {
        type: In([
          LoyaltyTaskType.BlockchainUser,
          LoyaltyTaskType.Bridge,
          LoyaltyTaskType.DEXLiquidityProvider,
          LoyaltyTaskType.GitCoin,
          LoyaltyTaskType.NFT,
          LoyaltyTaskType.NativeHolder,
          LoyaltyTaskType.Token,
          LoyaltyTaskType.ValueHolder,
        ]),
        endAt: Raw((alias) => `(${alias} > NOW() OR ${alias} IS NULL)`),
      },
    },
    ['loyaltyTask'],
  );

  await taskProgressModel.removeTaskProgresses(taskProgresses);
  await walletUserModel.deleteByInvestorId(investorId);
};
