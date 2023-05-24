import { Router } from 'express';

import { ClaimDto } from '../../types/dto/loyalty/ClaimDto';

import { parseAuthToken, bodyValidator } from '../../helpers';
import { getConfig } from '../../config';
import {
  getLoyaltyProjects,
  getLoyaltyProject,
  createLoyaltyProject,
  updateLoyaltyProject,
  checkLoyaltyProjectOwnership,
  deleteById,
  getFullByLinkTitle,
} from '../../services/loyalty/loyaltyProject';
import { claimAQTokens } from '../../services/loyalty/loyaltyProjectClaim';
import { getLoyaltyProjectsScoreboard } from '../../services/loyalty/loyaltyProjectScoreboard';
import { getFilterOptions } from '../../helpers/routerHelpers';
import { authMiddleware } from '../../middlewares/authValidating';
import { dtoValidationMiddleware } from '../../middlewares/dtoValidating';
import { CreateLoyaltyProjectDto, UpdateLoyaltyProjectDto } from '../../types/dto/loyalty/LoyaltyProjectDto';
import { CreateLoyaltyTaskDto } from '../../types/dto/loyalty/LoyaltyTaskDto';
import { createLoyaltyTask } from '../../services/loyalty/loyaltyTask/loyaltyTask';
import { fileUpload } from '../../middlewares/fileUpload';
import { plainToClass } from 'class-transformer';
import { ImageDto } from '../../types/dto/ImageDto';
import { validate } from 'class-validator';
import { compressImage, saveImage } from '../../services/image';
import { ImageMimeType } from '../../types/interfaces/image';
import { checkPartnerProjectOwnership } from '../../services/loyalty/partnerProject';

export const loyaltyProject = Router();

const { APP_SECRET } = getConfig();

loyaltyProject.get('/loyalty-projects', async (req, res, next) => {
  try {
    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };

    const stringPage = req.query.page;
    const page = isNaN(Number(stringPage)) || Number(stringPage) < 1 ? 1 : Number(req.query.page);
    const filterOptions = getFilterOptions(req.query);
    const loyaltyProjects = await getLoyaltyProjects(
      investorId,
      filterOptions,
      page,
      req.query.search ? String(req.query.search) : undefined,
    );
    res.send(loyaltyProjects);
  } catch (err) {
    next(err);
  }
});

loyaltyProject.post(
  '/loyalty-projects',
  authMiddleware,
  dtoValidationMiddleware(CreateLoyaltyProjectDto),
  async (req, res, next) => {
    try {
      const investorId = req['investorId'];

      const data = req.body as CreateLoyaltyProjectDto;

      const partnerProject = await checkPartnerProjectOwnership(data.partnerLinkTitle, investorId);

      const loyaltyProject = await createLoyaltyProject(data, partnerProject.id);

      res.send(loyaltyProject);
    } catch (err) {
      next(err);
    }
  },
);

loyaltyProject.get('/loyalty-projects/preview-image', authMiddleware, async (req, res, next) => {
  try {
    const config = getConfig();

    res.send(config.DEFAULT_LOYALTY_PROJECT_PREVIEW_IMAGE);
  } catch (error) {
    next(error);
  }
});

loyaltyProject.put(
  '/loyalty-projects/preview-image',
  authMiddleware,
  fileUpload.single('preview'),
  async (req, res, next) => {
    try {
      if (!req.file) throw new Error("File doesn't exist");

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

      if (!imageUrl) throw new Error('Image upload failed');

      res.send(imageUrl);
    } catch (error) {
      next(error);
    }
  },
);

loyaltyProject.put(
  '/loyalty-projects/:link',
  authMiddleware,
  dtoValidationMiddleware(UpdateLoyaltyProjectDto),
  async (req, res, next) => {
    try {
      const investorId = req['investorId'];

      const data = req.body as UpdateLoyaltyProjectDto;

      const projectLinkTitle = req.params.link;

      const { loyaltyProject } = await checkLoyaltyProjectOwnership(projectLinkTitle, investorId);

      const newLoyaltyProject = await updateLoyaltyProject(data, loyaltyProject.linkTitle);

      res.send(newLoyaltyProject);
    } catch (error) {
      next(error);
    }
  },
);

loyaltyProject.put(
  '/loyalty-projects/:link/preview-image',
  authMiddleware,
  fileUpload.single('preview'),
  async (req, res, next) => {
    try {
      const investorId = req['investorId'];

      const projectLinkTitle = req.params.link;

      if (!req.file) throw new Error("File doesn't exist");

      const { loyaltyProject } = await checkLoyaltyProjectOwnership(projectLinkTitle, investorId);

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

      if (!imageUrl) throw new Error('Image upload failed');

      const newLoyaltyProject = await updateLoyaltyProject({ previewImage: imageUrl }, loyaltyProject.linkTitle);

      res.send(newLoyaltyProject);
    } catch (error) {
      next(error);
    }
  },
);

loyaltyProject.delete('/loyalty-project/:link', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];
    const projectLinkTitle = req.params.link;

    const { loyaltyProject } = await checkLoyaltyProjectOwnership(projectLinkTitle, investorId);

    await deleteById(loyaltyProject.id);

    res.send({ success: true });
  } catch (error) {
    next(error);
  }
});

loyaltyProject.delete('/loyalty-project/:link/preview-image', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];
    const projectLinkTitle = req.params.link;

    const { loyaltyProject } = await checkLoyaltyProjectOwnership(projectLinkTitle, investorId);

    const config = getConfig();

    const newLoyaltyProject = await updateLoyaltyProject(
      {
        previewImage: config.DEFAULT_LOYALTY_PROJECT_PREVIEW_IMAGE,
      },
      loyaltyProject.linkTitle,
    );

    res.send(newLoyaltyProject);
  } catch (error) {
    next(error);
  }
});

loyaltyProject.post('/loyalty-projects/:link/task', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];

    const data = req.body as CreateLoyaltyTaskDto;

    const projectLinkTitle = req.params.link;

    const { loyaltyProject } = await checkLoyaltyProjectOwnership(projectLinkTitle, investorId);

    await createLoyaltyTask(projectLinkTitle, data);

    const newLoyaltyProject = await getFullByLinkTitle(loyaltyProject.linkTitle);

    res.send(newLoyaltyProject);
  } catch (error) {
    next(error);
  }
});

loyaltyProject.post('/loyalty-projects/:link/tasks', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];

    const data = req.body as CreateLoyaltyTaskDto[];

    const projectLinkTitle = req.params.link;

    const { loyaltyProject } = await checkLoyaltyProjectOwnership(projectLinkTitle, investorId);

    for (const taskData of data) {
      await createLoyaltyTask(loyaltyProject.linkTitle, taskData);
    }

    const newLoyaltyProject = await getFullByLinkTitle(loyaltyProject.linkTitle);

    res.send(newLoyaltyProject);
  } catch (error) {
    next(error);
  }
});

loyaltyProject.get('/loyalty-project/:link', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    const language = req.header('language');
    const full = req.query.full === 'true';
    if (!projectLinkTitle) throw new Error('no link');

    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const loyaltyProject = await getLoyaltyProject(projectLinkTitle, investorId, language, full);

    res.send(loyaltyProject);
  } catch (err) {
    next(err);
  }
});

loyaltyProject.get('/loyalty-project/:link/scoreboard', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    const { page, pageSize } = req.query as unknown as { page: number; pageSize: number };

    if (!projectLinkTitle) throw new Error('no link');

    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const loyaltyProjectsScoreboard = await getLoyaltyProjectsScoreboard(
      projectLinkTitle,
      investorId,
      page || 1,
      pageSize || 25,
    );

    res.send(loyaltyProjectsScoreboard);
  } catch (err) {
    next(err);
  }
});

loyaltyProject.get('/loyalty-project/:link', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    const language = req.header('language');
    if (!projectLinkTitle) throw new Error('no link');

    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const loyaltyProject = await getLoyaltyProject(projectLinkTitle, investorId, language);

    res.send(loyaltyProject);
  } catch (err) {
    next(err);
  }
});

loyaltyProject.post('/loyalty-project/:link/claim', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    if (!projectLinkTitle) throw new Error('no link');

    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    if (!investorId) throw new Error('no investor');

    const rewards = await bodyValidator(ClaimDto, req.body);

    const claimed = await claimAQTokens(projectLinkTitle, investorId, rewards);

    res.send({ success: claimed });
  } catch (err) {
    next(err);
  }
});
