import { Router } from 'express';
import { authMiddleware } from '../../../middlewares/authValidating';
import { UpdateLoyaltyTaskDto } from '../../../../db/types/interfaces/loyalty/LoyaltyTaskDto';
import {
  checkLoyaltyTaskExists,
  deleteById,
  updateLoyaltyTask,
} from '../../../services/loyalty/loyaltyTask/loyaltyTask';
import { checkLoyaltyProjectOwnership, getFullByLinkTitle } from '../../../services/loyalty/loyaltyProject';
import { RequestLogger } from '../../../services/logger';
const logger = new RequestLogger();

export const task = Router();

task.put('/admin/loyalty/task/:id', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];

    const data = req.body as UpdateLoyaltyTaskDto;

    const loyaltyTaskId = req.params.id;

    const loyaltyTask = await checkLoyaltyTaskExists(Number(loyaltyTaskId));

    const { loyaltyProject } = await checkLoyaltyProjectOwnership({
      investorId,
      loyaltyProjectId: loyaltyTask.loyaltyProjectId,
    });

    await updateLoyaltyTask(Number(loyaltyTaskId), data, +investorId);

    const newLoyaltyProject = await getFullByLinkTitle(loyaltyProject.linkTitle);
    logger.info(req, { response: newLoyaltyProject });
    res.send(newLoyaltyProject);
  } catch (error) {
    next(error);
  }
});

task.delete('/admin/loyalty/task/:id', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'];

    const loyaltyTaskId = req.params.id;

    const loyaltyTask = await checkLoyaltyTaskExists(Number(loyaltyTaskId));

    const { loyaltyProject } = await checkLoyaltyProjectOwnership({
      investorId,
      loyaltyProjectId: loyaltyTask.loyaltyProjectId,
    });

    await deleteById(Number(loyaltyTaskId));

    const newLoyaltyProject = await getFullByLinkTitle(loyaltyProject.linkTitle);
    logger.info(req, { response: newLoyaltyProject });
    res.send(newLoyaltyProject);
  } catch (error) {
    next(error);
  }
});
