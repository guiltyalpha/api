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
import { fileUpload } from '../../middlewares/fileUpload';
import { bodyValidator } from '../../helpers';
import { createNft } from '../../services/nft';
import { CreateTokenDto } from '../../../db/types/interfaces/contractDto';
import { TokenType } from '../../../db/types/interfaces/loyalty';
import { createContract } from '../../services/contracts';
const { CONTRACT_PRIVATE_KEY } = getConfig();
export const reward = Router();

reward.post('/admin/reward/nft', fileUpload('file').single('image'), async (req, res, next) => {
  const data: CreateNftRewardDto = JSON.parse(req.body.data);
  const image = req.file;
  const validatedDtoData = await bodyValidator(CreateNftRewardDto, data);
  try {
    const result = await createNft(req['investorId'], image, validatedDtoData);
    res.send(result);
  } catch (error) {
    next(error);
  }
});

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
