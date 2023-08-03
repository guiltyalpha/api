import { Router } from 'express';
import { authMiddleware } from '../../../middlewares/authValidating';
import { dtoValidationMiddleware } from '../../../middlewares/dtoValidating';
import {
  CreatePartnerProjectDto,
  UpdatePartnerProjectDto,
} from '../../../../db/types/interfaces/loyalty/PartnerProjectDto';
import { createPartnerProject, updatePartnerProject } from '../../../services/loyalty/partnerProject';
import { fileUpload } from '../../../middlewares/fileUpload';
import { plainToClass } from 'class-transformer';
import { ImageDto } from '../../../../db/types/interfaces/ImageDto';
import { validate } from 'class-validator';
import { compressImage, saveImage } from '../../../services/image';
import { ImageMimeType } from '../../../../db/types/interfaces/ImageDto';
import { getConfig } from '../../../config';
import { Logger } from '../../../helpers/dataDogLogger';
import { NotFoundError, NotFoundErrorKeys } from '../../../errors/NotFoundError';
import { BadRequestError, BadRequestErrorKeys } from '../../../errors';
const dataDogLogger = new Logger();

export const project = Router();

project.post(
  '/admin/loyalty/project',
  authMiddleware,
  dtoValidationMiddleware(CreatePartnerProjectDto),
  async (req, res, next) => {
    try {
      const investorId = req['investorId'];
      const partnerProject = await createPartnerProject(req.body, investorId);
      dataDogLogger.info(req, { response: { partnerProject } });
      res.send({ project: partnerProject });
    } catch (error) {
      next(error);
    }
  },
);

project.put(
  '/admin/loyalty/project/:link',
  authMiddleware,
  dtoValidationMiddleware(UpdatePartnerProjectDto),
  async (req, res, next) => {
    try {
      const projectLinkTitle = req.params.link;
      if (!projectLinkTitle) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no link');
      const investorId = req['investorId'];

      const partnerProject = await updatePartnerProject(req.body, investorId, projectLinkTitle);
      dataDogLogger.info(req, { project: partnerProject });
      res.send({ project: partnerProject });
    } catch (error) {
      next(error);
    }
  },
);

project.put(
  '/admin/loyalty/project/:link/logo',
  authMiddleware,
  fileUpload('file').single('logo'),
  async (req, res, next) => {
    try {
      const projectLinkTitle = req.params.link;
      if (!projectLinkTitle) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no link');
      const investorId = req['investorId'];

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

      const compressedBuffer = await compressImage(saveImageDto.data);

      const compressedSize = compressedBuffer.toString().length;

      const imageUrl = await saveImage({
        ...saveImageDto,
        size: compressedSize,
        data: compressedBuffer,
        mimeType: ImageMimeType.PNG,
      });

      if (!imageUrl) throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'Image upload failed');

      const partnerProject = await updatePartnerProject({ logo: imageUrl }, investorId, projectLinkTitle);
      dataDogLogger.info(req, { project: partnerProject });
      res.send({ project: partnerProject });
    } catch (error) {
      next(error);
    }
  },
);

project.delete('/admin/loyalty/project/:link/logo', authMiddleware, async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    if (!projectLinkTitle) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no link');
    const investorId = req['investorId'];

    const config = getConfig();

    const partnerProject = await updatePartnerProject(
      { logo: config.DEFAULT_PARTNER_PROJECT_LOGO },
      investorId,
      projectLinkTitle,
    );
    dataDogLogger.info(req, { project: partnerProject });
    res.send({ project: partnerProject });
  } catch (error) {
    next(error);
  }
});
