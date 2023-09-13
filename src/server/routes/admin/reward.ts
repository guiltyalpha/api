import { Router } from 'express';
import Web3 from 'web3';
const web3 = new Web3();
import { authMiddleware } from '../../middlewares/authValidating';
import { dtoValidationMiddleware } from '../../middlewares/dtoValidating';
import { getConfig } from '../../config';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { CreateNftRewardDto } from '../../../db/types/interfaces/loyalty/reward';
import { contractModel, loyaltyProjectModel } from '../../../db/models';
import {
  getMessageHash as getCollectionMessageHash,
  getNonce,
  getTotalSupply,
} from '../../services/blockchainScanerApis/collection';
import {
  getRewardVerified,
  getMessageHash as getTreasuryMessageHash,
} from '../../services/blockchainScanerApis/treasury';
import { nftModel } from '../../../db/models/nftModel';
import { loyaltyRewardModel } from '../../../db/models/loyaltyRewardModel';
import { constants } from '../../config/constants';
import { Networks } from '../../../db/types/interfaces/blockchain.types';
import { LoyaltyReward } from '../../../db/entity';
const { CONTRACT_PRIVATE_KEY } = getConfig();
export const reward = Router();

reward.post(
  '/admin/reward/nft',
  authMiddleware,
  dtoValidationMiddleware(CreateNftRewardDto),
  async (req, res, next) => {
    try {
      const treasuryContract = constants.blockchain[Networks.Goerli].treasuryContract;
      const contract = await contractModel.getById(req.body.contractId);

      if (!treasuryContract) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'treasuryContract not found');
      if (!contract) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'contract not found');

      const nftIds: number[] = [];
      const rewardIds: number[] = [];

      const totalSupply = await getTotalSupply(contract.address, contract.chainId);
      const nonce = await getNonce(contract.address, contract.chainId);
      let totalAmount = 0;

      for (const reward of req.body.rewards) {
        totalAmount += (reward.endPlace - reward.startPlace + 1) * reward.amount;
      }

      for (let i = totalSupply + 1; i < totalSupply + totalAmount; i++) {
        nftIds.push(i);
        await nftModel.create({
          nftId: i,
          name: req.body.name,
          contractId: req.body.contractId,
          image: req.body.image,
        });
      }

      for (const reward of req.body.rewards) {
        if (reward.id && !reward.verified) {
          await loyaltyRewardModel.deleteById(reward.id);
        } else {
          const loyaltyReward = await loyaltyRewardModel.create({
            amount: reward.amount,
            isClaimable: true,
            description: req.body.name,
            startPlace: reward.startPlace,
            endPlace: reward.endPlace,
            loyaltyProjectId: req.body.loyaltyProjectId,
            contractId: req.body.contractId,
            tokenIds: nftIds,
          });

          await rewardIds.push(loyaltyReward.id);
        }
      }

      const collectionMessageHash = await getCollectionMessageHash(
        contract.address,
        contract.chainId,
        treasuryContract,
        totalAmount,
        treasuryContract,
        nonce,
      );

      const treasuryMessageHash = await getTreasuryMessageHash(
        treasuryContract,
        contract.chainId,
        req.body.loyaltyProjectId,
        collectionMessageHash,
        rewardIds,
      );

      const signer = await web3.eth.accounts.privateKeyToAccount(CONTRACT_PRIVATE_KEY);

      const collectionSignature_ = signer.sign(collectionMessageHash).signature;
      const treasurySignature_ = signer.sign(treasuryMessageHash).signature;

      res.send({
        questId_: req.body.loyaltyProjectId,
        token_: null, // TODO: not clear which token?
        amount_: totalAmount,
        rewardIds_: rewardIds,
        nonce_: nonce,
        collectionSignature_,
        treasurySignature_,
      });
    } catch (error) {
      next(error);
    }
  },
);

reward.post('/admin/reward/verify', authMiddleware, async (req, res, next) => {
  const rewards = await loyaltyRewardModel.getAllByProjectId(req.body.questId);
  const rewardIds: number[] = [];

  for (const reward of rewards) {
    rewardIds.push(reward.id);
  }

  // const verifiedRewards = await getRewardVerified(rewardIds);

  return [];
});

reward.get('/admin/:contractId/:nftId', authMiddleware, async (req, res, next) => {
  const nft = await nftModel.getByParams({
    contractId: req.params.contractId,
    nftId: req.params.nftId,
  });

  res.send(nft);
});
