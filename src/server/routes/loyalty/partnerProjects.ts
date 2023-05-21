import { Router } from 'express';
import { createPartnerProject, getPartnerProject, updatePartnerProject } from '../../services/loyalty/partnerProject';
import { authMiddleware } from '../../middlewares/authValidating';
import { dtoValidationMiddleware } from '../../middlewares/dtoValidating';
import { CreatePartnerProjectDto, UpdatePartnerProjectDto } from '../../types/dto/loyalty/PartnerProjectDto';
import { plainToClass } from 'class-transformer';
import { ImageDto } from '../../types/dto/ImageDto';
import { validate } from 'class-validator';
import { compressImage, saveImage } from '../../services/image';
import { fileUpload } from '../../middlewares/fileUpload';
import { ImageMimeType } from '../../types/interfaces/image';
import { getConfig } from '../../config';

export const partnerProject = Router();

partnerProject.post(
  '/partner-projects',
  authMiddleware,
  dtoValidationMiddleware(CreatePartnerProjectDto),
  async (req, res, next) => {
    try {
      const investorId = req['investorId'];
      const partnerProject = await createPartnerProject(req.body, investorId);

      res.send({ project: partnerProject });
    } catch (error) {
      next(error);
    }
  },
);

partnerProject.get('/partner-projects/:link', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    const language = req.header('language');
    if (!projectLinkTitle) throw new Error('no link');

    const project = await getPartnerProject(projectLinkTitle, language);

    res.send({ project });
  } catch (error) {
    next(error);
  }
});

partnerProject.put(
  '/partner-projects/:link',
  authMiddleware,
  dtoValidationMiddleware(UpdatePartnerProjectDto),
  async (req, res, next) => {
    try {
      const projectLinkTitle = req.params.link;
      if (!projectLinkTitle) throw new Error('no link');
      const investorId = req['investorId'];

      const partnerProject = await updatePartnerProject(req.body, investorId, projectLinkTitle);

      res.send({ project: partnerProject });
    } catch (error) {
      next(error);
    }
  },
);

partnerProject.put(
  '/partner-projects/:link/logo',
  authMiddleware,
  fileUpload.single('logo'),
  async (req, res, next) => {
    try {
      const projectLinkTitle = req.params.link;
      if (!projectLinkTitle) throw new Error('no link');
      const investorId = req['investorId'];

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

      const compressedBuffer = await compressImage(saveImageDto.data);

      const compressedSize = compressedBuffer.toString().length;

      const imageUrl = await saveImage({
        ...saveImageDto,
        size: compressedSize,
        data: compressedBuffer,
        mimeType: ImageMimeType.PNG,
      });

      if (!imageUrl) throw new Error('Image upload failed');

      const partnerProject = await updatePartnerProject({ logo: imageUrl }, investorId, projectLinkTitle);

      res.send({ project: partnerProject });
    } catch (error) {
      next(error);
    }
  },
);

partnerProject.delete('/partner-projects/:link/logo', authMiddleware, async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    if (!projectLinkTitle) throw new Error('no link');
    const investorId = req['investorId'];

    const config = getConfig();

    const partnerProject = await updatePartnerProject(
      { logo: config.DEFAULT_PARTNER_PROJECT_LOGO },
      investorId,
      projectLinkTitle,
    );

    res.send({ project: partnerProject });
  } catch (error) {
    next(error);
  }
});
