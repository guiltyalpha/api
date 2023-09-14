import { Router } from 'express';
import { authMiddleware } from '../../middlewares/authValidating';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { CreateNftRewardDto } from '../../../db/types/interfaces/loyalty/reward';
import { getRewardVerified } from '../../services/blockchain/treasury';
import { nftModel } from '../../../db/models/nftModel';
import { loyaltyRewardModel } from '../../../db/models/loyaltyRewardModel';
import { constants } from '../../config/constants';
import { fileUpload } from '../../middlewares/fileUpload';
import { bodyValidator } from '../../helpers';
import { createNft } from '../../services/nft';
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
  const groupedRewards = {};

  for (const reward of rewards) {
    if (!groupedRewards[reward.contract.chainId]) {
      groupedRewards[reward.contract.chainId] = [reward.id];
    } else {
      groupedRewards[reward.contract.chainId].push(reward.id);
    }
  }

  const result = {};
  for (const chainId of Object.keys(groupedRewards)) {
    result[chainId] = [];
    const treasuryContract = constants.blockchain[chainId].treasuryContract;
    if (!treasuryContract) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'treasuryContract not found');

    const verifiedRewards = await getRewardVerified(treasuryContract, chainId, groupedRewards[chainId]);
    for (let i = 0; i < groupedRewards[chainId].length; i++) {
      result[chainId].push({
        rewardId: groupedRewards[chainId][i],
        isVerified: verifiedRewards[i],
      });
    }
  }

  res.send(result);
});

reward.get('/admin/:contractId/:nftId', authMiddleware, async (req, res, next) => {
  const nft = await nftModel.getByParams({
    contractId: req.params.contractId,
    nftId: req.params.nftId,
  });

  res.send(nft);
});
