import {
  CreateNftRewardDto,
  CreateTokenRewardDto,
  CreateWhitelistRewardDto,
} from '../../../db/types/interfaces/loyalty/reward';
import { NotFoundError, NotFoundErrorKeys } from '../../errors';
import { amlCheck, deleteReward, updateVerified } from '../../services/reward/reward';

import { LoyaltyReward } from '../../../db/entity';
import { Router } from 'express';
import { authMiddleware } from '../../middlewares/authValidating';
import { bodyValidator } from '../../helpers';
import { contractModel } from '../../../db/models';
import { createNft } from '../../services/reward/nft';
import { createTokenRewards } from '../../services/reward/token';
import { createWhitelistReward } from '../../services/reward/whitelist';
import { fileUpload } from '../../middlewares/fileUpload';
import { getConfig } from '../../config';
import { nftModel } from '../../../db/models/nftModel';

const config = getConfig();

export const reward = Router();

reward.get('/admin/reward/aml-check', authMiddleware, async (req, res, next) => {
  try {
    res.send({ success: true });
    return;
    const amlCheckStatus: boolean = await amlCheck(req['investorId'] as number);

    res.send({ success: amlCheckStatus });
  } catch (error) {
    console.log(error);
    next(error);
  }
});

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

reward.post('/admin/reward/token', authMiddleware, async (req, res, next) => {
  try {
    const data: CreateTokenRewardDto = req.body;
    const validatedData = await bodyValidator(CreateTokenRewardDto, data);

    const result = await createTokenRewards(req['investorId'], validatedData);

    res.send(result);
  } catch (error) {
    next(error);
  }
});

reward.post('/admin/reward/whitelist', authMiddleware, async (req, res, next) => {
  try {
    const result: LoyaltyReward[] = [];

    const data = req.body as CreateWhitelistRewardDto[];

    for (const item of data) {
      const itemResult = await createWhitelistReward(req['investorId'], item);
      result.push(itemResult);
    }

    res.send(result);
  } catch (error) {
    next(error);
  }
});

reward.post('/admin/reward/verify', authMiddleware, async (req, res, next) => {
  try {
    const result = await updateVerified(req.body.questId);

    res.send(result);
  } catch (error) {
    next(error);
  }
});

reward.delete('/admin/reward/:id', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];
    const rewardId = req.params.id;

    await deleteReward(investorId, Number(rewardId));

    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});

reward.get('/nft/opensea/:contractId', async (req, res, next) => {
  try {
    const contract = await contractModel.getById(Number(req.params.contractId));

    if (!contract) {
      throw new NotFoundError(NotFoundErrorKeys.NotFound);
    }

    res.send({
      name: contract.name,
      description: contract.metadata.description || contract.name,
      image: `https://${config.S3_BUCKET}.s3.amazonaws.com/${contract.logo}`,
      external_link: `https://${config.S3_BUCKET}.s3.amazonaws.com/${contract.logo}`,
      collaborators: [],
    });
  } catch (error) {
    next(error);
  }
});

reward.get('/nft/opensea/:contractId/:nftId', async (req, res, next) => {
  try {
    const nft = await nftModel.getByParams({
      contractId: Number(req.params.contractId),
      nftId: Number(req.params.nftId),
    });

    if (!nft) {
      throw new NotFoundError(NotFoundErrorKeys.NotFound);
    }

    res.send({
      description: nft.contract?.metadata?.description || nft.name,
      external_url: `https://${config.S3_BUCKET}.s3.amazonaws.com/${nft.image}`,
      image: `https://${config.S3_BUCKET}.s3.amazonaws.com/${nft.image}`,
      name: nft.name,
      attributes: [],
    });
  } catch (error) {
    next(error);
  }
});

reward.get('/nft/:contractId/:nftId', async (req, res, next) => {
  try {
    const nft = await nftModel.getByParams({
      contractId: Number(req.params.contractId),
      nftId: Number(req.params.nftId),
    });

    res.send(nft);
  } catch (error) {
    next(error);
  }
});
