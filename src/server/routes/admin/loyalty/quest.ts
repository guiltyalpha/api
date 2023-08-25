import { Router } from 'express';
import { authMiddleware } from '../../../middlewares/authValidating';
import { dtoValidationMiddleware } from '../../../middlewares/dtoValidating';
import {
  CreateLoyaltyProjectDto,
  UpdateLoyaltyProjectDto,
} from '../../../../db/types/interfaces/loyalty/LoyaltyProjectDto';
import { checkPartnerProjectOwnership } from '../../../services/loyalty/partnerProject';
import {
  checkLoyaltyProjectOwnership,
  createLoyaltyProject,
  deleteById,
  updateLoyaltyProject,
} from '../../../services/loyalty/loyaltyProject';
import { getConfig } from '../../../config';
import { fileUpload } from '../../../middlewares/fileUpload';
import { plainToClass } from 'class-transformer';
import { ImageDto } from '../../../../db/types/interfaces/ImageDto';
import { validate } from 'class-validator';
import { compressImage, saveImage } from '../../../services/image';
import { ImageMimeType } from '../../../../db/types/interfaces/ImageDto';
import { CreateLoyaltyTaskDto, UpdateLoyaltyTaskDto } from '../../../../db/types/interfaces/loyalty/LoyaltyTaskDto';
import { createLoyaltyTask, updateAndReplaceLoyaltyTasks } from '../../../services/loyalty/loyaltyTask/loyaltyTask';
import { Logger } from '../../../helpers/dataDogLogger';
import { createToken } from '../../../services/loyalty/tokens';
import { createLoyaltyRewards, updateLoyaltyRewads } from '../../../services/loyalty/loyaltyRewards.service';
import { CreateLoyaltyRewardDto } from '../../../../db/types/interfaces/loyalty/reward';
import { CreateTokenDto } from '../../../../db/types/interfaces/token';
import { investorModel } from '../../../../db/models';
import { Investor } from '../../../../db/entity';
import { BadRequestError, BadRequestErrorKeys } from '../../../errors';
import { NotFoundError, NotFoundErrorKeys } from '../../../errors/NotFoundError';
import { isTelegramBotInvited } from '../../../services/socialAuth/telegram';
const dataDogLogger = new Logger();

export const quest = Router();

quest.get('/admin/loyalty/quest/preview-image', authMiddleware, async (req, res, next) => {
  try {
    const config = getConfig();

    dataDogLogger.info(req, { response: config.DEFAULT_LOYALTY_PROJECT_PREVIEW_IMAGE });
    res.send(config.DEFAULT_LOYALTY_PROJECT_PREVIEW_IMAGE);
  } catch (error) {
    next(error);
  }
});

quest.get('/admin/loyalty/quest/getAdminTasksSettings', authMiddleware, async (req, res, next) => {
  try {
    const { ADMIN_TASK_LIMIT, TELEGRAM_BOT_NAME } = getConfig();
    const response = {
      limit: ADMIN_TASK_LIMIT,
      tgBotLink: `https://t.me/${TELEGRAM_BOT_NAME}`,
    };
    dataDogLogger.info(req, { response });
    res.send(response);
  } catch (error) {
    next(error);
  }
});

quest.put(
  '/admin/loyalty/quest/preview-image',
  authMiddleware,
  fileUpload('file').single('preview'),
  async (req, res, next) => {
    try {
      if (!req.file) throw new NotFoundError(NotFoundErrorKeys.NotFound, "File doesn't exist");

      const saveImageDto = plainToClass(
        ImageDto,
        { ...req.file, name: req.file.originalname, data: req.file.buffer, mimeType: req.file.mimetype },
        {
          enableImplicitConversion: true,
          excludeExtraneousValues: true,
        },
      );

      const validationErrors = await validate(saveImageDto, { validationError: { target: false, value: false } });

      if (validationErrors.length) {
        throw validationErrors[0];
      }

      const compressedBuffer = await compressImage(saveImageDto.data, 345);

      const compressedSize = compressedBuffer.toString().length;

      const imageUrl = await saveImage({
        ...saveImageDto,
        size: compressedSize,
        data: compressedBuffer,
        mimeType: ImageMimeType.PNG,
      });

      if (!imageUrl) throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'Image upload failed');

      dataDogLogger.info(req, { response: { imageUrl } });
      res.send(imageUrl);
    } catch (error) {
      next(error);
    }
  },
);

quest.post(
  '/admin/loyalty/quest',
  authMiddleware,
  dtoValidationMiddleware(CreateLoyaltyProjectDto),
  async (req, res, next) => {
    try {
      const investorId = req['investorId'];

      const data = req.body as CreateLoyaltyProjectDto;

      const partnerProject = await checkPartnerProjectOwnership(data.partnerLinkTitle, investorId);

      const loyaltyProject = await createLoyaltyProject(data, partnerProject.id);

      dataDogLogger.info(req, { response: { loyaltyProject } });
      res.send(loyaltyProject);
    } catch (err) {
      next(err);
    }
  },
);

quest.put(
  '/admin/loyalty/quest/:link',
  authMiddleware,
  dtoValidationMiddleware(UpdateLoyaltyProjectDto),
  async (req, res, next) => {
    try {
      const investorId = req['investorId'];

      const data = req.body as UpdateLoyaltyProjectDto;

      const projectLinkTitle = req.params.link;

      const { loyaltyProject } = await checkLoyaltyProjectOwnership({
        investorId,
        loyaltyProjectLinkTitle: projectLinkTitle,
      });

      const newLoyaltyProject = await updateLoyaltyProject(data, loyaltyProject.linkTitle);

      dataDogLogger.info(req, { response: { newLoyaltyProject } });
      res.send(newLoyaltyProject);
    } catch (error) {
      next(error);
    }
  },
);

quest.delete('/admin/loyalty/quest/:link', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];
    const projectLinkTitle = req.params.link;

    const { loyaltyProject } = await checkLoyaltyProjectOwnership({
      investorId,
      loyaltyProjectLinkTitle: projectLinkTitle,
    });

    await deleteById(loyaltyProject.id);

    dataDogLogger.info(req, { response: { success: true } });
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});

quest.put(
  '/admin/loyalty/quest/:link/preview-image',
  authMiddleware,
  fileUpload('file').single('preview'),
  async (req, res, next) => {
    try {
      const investorId = req['investorId'];

      const projectLinkTitle = req.params.link;

      if (!req.file) throw new NotFoundError(NotFoundErrorKeys.NotFound, "File doesn't exist");

      const { loyaltyProject } = await checkLoyaltyProjectOwnership({
        investorId,
        loyaltyProjectLinkTitle: projectLinkTitle,
      });

      const saveImageDto = plainToClass(
        ImageDto,
        { ...req.file, name: req.file.originalname, data: req.file.buffer, mimeType: req.file.mimetype },
        {
          enableImplicitConversion: true,
          excludeExtraneousValues: true,
        },
      );

      const validationErrors = await validate(saveImageDto, { validationError: { target: false, value: false } });

      if (validationErrors.length) {
        throw validationErrors[0];
      }

      const compressedBuffer = await compressImage(saveImageDto.data, 345);

      const compressedSize = compressedBuffer.toString().length;

      const imageUrl = await saveImage({
        ...saveImageDto,
        size: compressedSize,
        data: compressedBuffer,
        mimeType: ImageMimeType.PNG,
      });

      if (!imageUrl) throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'Image upload failed');

      const newLoyaltyProject = await updateLoyaltyProject({ previewImage: imageUrl }, loyaltyProject.linkTitle);

      dataDogLogger.info(req, { response: newLoyaltyProject });
      res.send(newLoyaltyProject);
    } catch (error) {
      next(error);
    }
  },
);

quest.delete('/admin/loyalty/quest/:link/preview-image', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];
    const projectLinkTitle = req.params.link;

    const { loyaltyProject } = await checkLoyaltyProjectOwnership({
      investorId,
      loyaltyProjectLinkTitle: projectLinkTitle,
    });

    const config = getConfig();

    const newLoyaltyProject = await updateLoyaltyProject(
      {
        previewImage: config.DEFAULT_LOYALTY_PROJECT_PREVIEW_IMAGE,
      },
      loyaltyProject.linkTitle,
    );

    dataDogLogger.info(req, { newLoyaltyProject });
    res.send(newLoyaltyProject);
  } catch (error) {
    next(error);
  }
});

quest.post('/admin/loyalty/quest/:link/tasks', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];

    const data = req.body as CreateLoyaltyTaskDto[];

    const projectLinkTitle = req.params.link;

    const { loyaltyProject } = await checkLoyaltyProjectOwnership({
      investorId,
      loyaltyProjectLinkTitle: projectLinkTitle,
    });

    for (const taskData of data) {
      await createLoyaltyTask(loyaltyProject.linkTitle, taskData);
    }

    const newLoyaltyProject = await updateLoyaltyProject({}, loyaltyProject.linkTitle);

    dataDogLogger.info(req, { newLoyaltyProject });
    res.send(newLoyaltyProject);
  } catch (error) {
    next(error);
  }
});

quest.put('/admin/loyalty/quest/:link/tasks', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];

    const data = req.body as Array<CreateLoyaltyTaskDto | UpdateLoyaltyTaskDto>;

    const projectLinkTitle = req.params.link;

    const { loyaltyProject } = await checkLoyaltyProjectOwnership({
      investorId,
      loyaltyProjectLinkTitle: projectLinkTitle,
    });

    await updateAndReplaceLoyaltyTasks(loyaltyProject.linkTitle, data);

    const newLoyaltyProject = await updateLoyaltyProject({}, loyaltyProject.linkTitle);

    dataDogLogger.info(req, { newLoyaltyProject });
    res.send(newLoyaltyProject);
  } catch (error) {
    next(error);
  }
});

quest.post('/admin/loyalty/quest/:link/token', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];

    const data = req.body as CreateTokenDto;

    const createdToken = await createToken(data, investorId);
    dataDogLogger.info(req, { createdToken });
    res.send({
      success: true,
      response: createdToken,
    });
  } catch (error) {
    next(error);
  }
});

quest.post('/admin/loyalty/quest/:link/rewards', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];
    const rewards = req.body as CreateLoyaltyRewardDto[];

    const projectLinkTitle = req.params.link;
    const { loyaltyProject } = await checkLoyaltyProjectOwnership({
      investorId,
      loyaltyProjectLinkTitle: projectLinkTitle,
    });

    const investor = await investorModel.getByInvestorId(investorId);
    await createLoyaltyRewards(loyaltyProject, rewards, investor as Investor);

    dataDogLogger.info(req, { loyaltyProject });
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});

quest.put('/admin/loyalty/quest/:link/rewards', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];
    const rewards = req.body as CreateLoyaltyRewardDto[];

    const projectLinkTitle = req.params.link;
    const { loyaltyProject } = await checkLoyaltyProjectOwnership({
      investorId,
      loyaltyProjectLinkTitle: projectLinkTitle,
    });

    const investor = await investorModel.getByInvestorId(investorId);
    await updateLoyaltyRewads(loyaltyProject, rewards, investor as Investor);

    dataDogLogger.info(req, { loyaltyProject });
    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});

quest.get('/admin/loyalty/quest/checkIsBotInvited', authMiddleware, async (req, res, next) => {
  try {
    const inviteLink = req.query.inviteLink;
    res.send({ success: true, isBotInvited: await isTelegramBotInvited(inviteLink as string) });
  } catch (error) {
    next(error);
  }
});
