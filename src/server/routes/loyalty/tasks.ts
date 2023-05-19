import { Router } from 'express';

import { completeLoyaltyTask } from '../../services/loyalty/loyaltyTask';
import { authMiddleware } from '../../middlewares/authValidating';
import { parseAuthToken } from '../../helpers';
import { getConfig } from '../../config';
import { getOnboardingTasks } from '../../services/loyalty/loyaltyTask/onboardingTasks';
import { dtoValidationMiddleware } from '../../middlewares/dtoValidating';
import { UpdateLoyaltyTaskDto, UpdateLoyaltyTaskDtoTypes } from '../../types/dto/loyalty/LoyaltyTaskDto';
import { loyaltyTaskModel } from '../../../db/models/loyaltyTaskModel';
import { loyaltyProjectModel, partnerProjectModel } from '../../../db/models';
import { updateLoyaltyTask } from '../../services/loyalty/loyaltyTask/loyaltyTask';
import { getBaseProjectInfo } from '../../services/loyalty/loyaltyProject';

const { APP_SECRET } = getConfig();

export const loyaltyTasks = Router();

loyaltyTasks.get('/loyalty-tasks/onboarding', async (req, res, next) => {
  try {
    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const language = req.header('language');
    const result = await getOnboardingTasks(investorId, language);
    res.send(result);
  } catch (error) {
    next(error);
  }
});

loyaltyTasks.post('/loyalty-tasks/:loyaltyTaskId/completed', authMiddleware, async (req, res, next) => {
  try {
    const loyaltyTaskId = Number(req.params.loyaltyTaskId);

    const language = req.header('language');
    if (!loyaltyTaskId) throw new Error('no loyaltyTaskId');

    const success = await completeLoyaltyTask(req['investorId'] as number, loyaltyTaskId, req.body, language);

    res.send({ success });
  } catch (error) {
    next(error);
  }
});

loyaltyTasks.put('/loyalty-tasks/:id', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];

    const data = req.body as UpdateLoyaltyTaskDto;

    const loyaltyTaskId = req.params.id;

    const loyaltyTask = await loyaltyTaskModel.getById(Number(loyaltyTaskId));
    if (!loyaltyTask) throw new Error('Task does not exist');

    const loyaltyProject = await loyaltyProjectModel.getById(loyaltyTask.loyaltyProjectId);
    if (!loyaltyProject) throw new Error('Loyalty project does not exist');

    const partnerProjectLinkTitle = loyaltyProject.partnerProjects[0]?.linkTitle;
    if (!partnerProjectLinkTitle) throw new Error('Project does not exist');

    const partnerProject = await partnerProjectModel.getByLinkTitleAndInvestorId(partnerProjectLinkTitle, investorId);
    if (!partnerProject) throw new Error('Partner project not found');

    await updateLoyaltyTask(Number(loyaltyTaskId), data);

    const newLoyaltyProject = await loyaltyProjectModel.getByLinkTitle(loyaltyProject.linkTitle);

    res.send({
      ...getBaseProjectInfo(newLoyaltyProject),
      shortDescription: newLoyaltyProject.shortDescription,
      projectDescription: newLoyaltyProject.projectDescription,
      loyaltyTasks: newLoyaltyProject.loyaltyTasks,
      fullRewards: newLoyaltyProject.rewards,
      tokensAmount: newLoyaltyProject.tokensAmount,
    });
  } catch (error) {
    next(error);
  }
});

loyaltyTasks.delete('/loyalty-tasks/:id', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];

    const loyaltyTaskId = req.params.id;

    const loyaltyTask = await loyaltyTaskModel.getById(Number(loyaltyTaskId));
    if (!loyaltyTask) throw new Error('Task does not exist');

    const loyaltyProject = await loyaltyProjectModel.getById(loyaltyTask.loyaltyProjectId);
    if (!loyaltyProject) throw new Error('Loyalty project does not exist');

    const partnerProjectLinkTitle = loyaltyProject.partnerProjects[0]?.linkTitle;
    if (!partnerProjectLinkTitle) throw new Error('Project does not exist');

    const partnerProject = await partnerProjectModel.getByLinkTitleAndInvestorId(partnerProjectLinkTitle, investorId);
    if (!partnerProject) throw new Error('Partner project not found');

    await loyaltyTaskModel.delete(Number(loyaltyTaskId));

    const newLoyaltyProject = await loyaltyProjectModel.getByLinkTitle(loyaltyProject.linkTitle);

    res.send({
      ...getBaseProjectInfo(newLoyaltyProject),
      shortDescription: newLoyaltyProject.shortDescription,
      projectDescription: newLoyaltyProject.projectDescription,
      loyaltyTasks: newLoyaltyProject.loyaltyTasks,
      fullRewards: newLoyaltyProject.rewards,
      tokensAmount: newLoyaltyProject.tokensAmount,
    });
  } catch (error) {
    next(error);
  }
});
