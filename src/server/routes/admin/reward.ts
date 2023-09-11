import { Router } from 'express';
import { authMiddleware } from '../../middlewares/authValidating';
import { dtoValidationMiddleware } from '../../middlewares/dtoValidating';
import {
  CreatePartnerProjectDto,
  UpdatePartnerProjectDto,
} from '../../../db/types/interfaces/loyalty/PartnerProjectDto';
import { createPartnerProject, updatePartnerProject } from '../../services/loyalty/partnerProject';
import { fileUpload } from '../../middlewares/fileUpload';
import { plainToClass } from 'class-transformer';
import { ImageDto } from '../../../db/types/interfaces/ImageDto';
import { validate } from 'class-validator';
import { compressImage, saveImage } from '../../services/image';
import { ImageMimeType } from '../../../db/types/interfaces/ImageDto';
import { getConfig } from '../../config';
import { Logger } from '../../helpers/dataDogLogger';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { BadRequestError, BadRequestErrorKeys } from '../../errors';
import { CreateNftRewardDto } from '../../../db/types/interfaces/loyalty/reward';
import { contractModel } from '../../../db/models';
import { getTotalSupply } from '../../services/blockchainScanerApis/collection';
import { nftModel } from '../../../db/models/nftModel';
const dataDogLogger = new Logger();

export const reward = Router();

reward.post(
  '/admin/reward/nft',
  authMiddleware,
  dtoValidationMiddleware(CreateNftRewardDto),
  async (req, res, next) => {
    try {
      const contract = await contractModel.getById(req.body.contractId);
      if (!contract) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'contract not found');
      const totalSupply = await getTotalSupply(contract.address, '0x5');

      for (let i = 0; i < totalSupply; i++) {
        nftModel.create({
          nftId: 10,
          name: req.body.name,
          contractId: req.body.contractId,
          image: req.body.image,
          id: 0,
        });
      }

      const totalAmount = req.body.endAt - req.body.startAt;

      res.send({ totalSupply });
      res.send(true);
    } catch (error) {
      next(error);
    }
  },
);
