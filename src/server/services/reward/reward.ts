import { walletUserModel } from '../../../db/models';
import { loyaltyRewardModel } from '../../../db/models/loyaltyRewardModel';
import { TokenType } from '../../../db/types/interfaces/loyalty';
import { BadRequestError, BadRequestErrorKeys } from '../../errors';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { getRewardVerified } from '../blockchain/reward/alphaTreasury';
import { privateKeyToAccount } from 'viem/accounts';
import { getConfig } from '../../config';
const { PUREFI_PRIVATE_KEY, PUREFI_AML_THRESHOLD, ENV } = getConfig();
import { PureFI } from '@purefi/verifier-sdk';

export const updateVerified = async (questId: number) => {
  const rewards = await loyaltyRewardModel.getAllByProjectId(questId);
  if (!rewards.length) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Quest rewards not found');

  const groupedRewards: Record<string, number[]> = {};

  for (const reward of rewards) {
    if (!reward.contract.chainId) continue;

    if (!groupedRewards[reward.contract.chainId]) {
      groupedRewards[reward.contract.chainId] = [reward.id];
    } else {
      groupedRewards[reward.contract.chainId].push(reward.id);
    }
  }

  const result: Record<string, { rewardId: number; isVerified: boolean }[]> = {};
  for (const chainId of Object.keys(groupedRewards)) {
    result[chainId] = [];

    const verifiedRewards = await getRewardVerified(chainId, groupedRewards[chainId]);
    for (let i = 0; i < groupedRewards[chainId].length; i++) {
      const isVerified = verifiedRewards[i];
      const rewardId = groupedRewards[chainId][i];

      await loyaltyRewardModel.updateById(rewardId, { verified: isVerified });

      result[chainId].push({
        rewardId,
        isVerified,
      });
    }
  }

  return result;
};

export const deleteReward = async (investorId: number, rewardId: number) => {
  const reward = await loyaltyRewardModel.getById(rewardId, ['contract']);

  if (!reward || (!reward.contract.chainId && reward.contract.type !== TokenType.Whitelist)) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Quest reward not found');
  }

  let verified = false;

  if (reward.contract.chainId) {
    [verified] = await getRewardVerified(reward.contract.chainId, [rewardId]);

    if (verified && !reward.verified) {
      await loyaltyRewardModel.updateById(rewardId, { verified: true });
    }
  }

  if ((reward.verified || verified) && reward.contract.type !== TokenType.Whitelist) {
    throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'Reward is already verified, unable to delete');
  }

  await loyaltyRewardModel.deleteById(rewardId);
};

export const amlCheck = async (investorId: number): Promise<boolean> => {
  return true;

  // const walletUser = await walletUserModel.getByInvestorId(investorId);
  // if (!walletUser) {
  //   throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'User does not have wallet user');
  // }

  // if (ENV != 'PROD') {
  //   await PureFI.setIssuerUrl('https://stage.issuer.app.purefi.io');
  // }

  // const payload = await preparePayload(walletUser.address);
  // const response = await PureFI.checkRisk(payload);
  // const riskScore = response[0].riskScore as number;

  // if (riskScore < PUREFI_AML_THRESHOLD) {
  //   return true;
  // }

  // return false;
};

async function preparePayload(sendAddress) {
  const addresses = [
    {
      address: sendAddress,
    },
  ];

  const message = JSON.stringify(addresses);

  const account = privateKeyToAccount(`0x${PUREFI_PRIVATE_KEY}`);
  const signature = await account.signMessage({ message });

  const payload = {
    message,
    signature,
  };

  return payload;
}
