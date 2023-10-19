import { Router } from 'express';
import { authMiddleware } from '../../middlewares/authValidating';
import {
  CreatePartnerProjectDto,
  UpdatePartnerProjectDto,
} from '../../../db/types/interfaces/loyalty/PartnerProjectDto';
import { createPartnerProject, updatePartnerProject } from '../../services/loyalty/partnerProject';
import { fileUpload } from '../../middlewares/fileUpload';
import { getConfig } from '../../config';
import { RequestLogger } from '../../services/logger';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { bodyValidator } from '../../helpers';
const logger = new RequestLogger();

export const project = Router();

project.post('/admin/project', authMiddleware, fileUpload('file').single('logo'), async (req, res, next) => {
  try {
    const data: CreatePartnerProjectDto = JSON.parse(req.body.data);
    const investorId = req['investorId'];
    const logo = req.file;

    const validatedDtoData = await bodyValidator(CreatePartnerProjectDto, data, true);

    const partnerProject = await createPartnerProject(validatedDtoData, logo, investorId);
    logger.info(req, { response: { partnerProject } });
    res.send({ project: partnerProject });
  } catch (error) {
    console.log(error);
    next(error);
  }
});

project.put('/admin/project/:link', authMiddleware, fileUpload('file').single('logo'), async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    if (!projectLinkTitle) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no link');
    const investorId = req['investorId'];

    const logo = req.file;
    const data: CreatePartnerProjectDto = JSON.parse(req.body.data);

    const validatedDtoData = await bodyValidator(UpdatePartnerProjectDto, data);

    const partnerProject = await updatePartnerProject(validatedDtoData, logo, investorId, projectLinkTitle);
    logger.info(req, { project: partnerProject });
    res.send({ project: partnerProject });
  } catch (error) {
    next(error);
  }
});

project.get('/admin/project/default-logo', authMiddleware, async (req, res, next) => {
  try {
    const config = getConfig();

    logger.info(req, { response: config.DEFAULT_PARTNER_PROJECT_LOGO });
    res.send(config.DEFAULT_PARTNER_PROJECT_LOGO);
  } catch (error) {
    next(error);
  }
});
