import { Router } from 'express';
import { createPartnerProject, getPartnerProject, updatePartnerProject } from '../services/partnerProject';
import { authMiddleware } from '../middlewares/authValidating';
import { dtoValidationMiddleware } from '../middlewares/dtoValidating';
import { CreatePartnerProjectDto, UpdatePartnerProjectDto } from '../types/dto/PartnerProjectDto';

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
