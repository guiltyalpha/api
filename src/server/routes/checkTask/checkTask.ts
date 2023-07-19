import { Router } from 'express';
import { loyaltyTaskModel } from '../../../db/models/loyaltyTaskModel';
import { checkTask } from '../../services/checkTask/checkTask.service';
import { BadRequestError, BadRequestErrorKeys } from '../../errors';
import { CheckTaskDto } from '../../types/dto/checkTask/checkTask.dto';

export const checkTaskRouter = Router();

checkTaskRouter.post('/checkTask/:loyaltyTaskId', async (req, res, next) => {
  const task = await loyaltyTaskModel.getByLoyaltyTaskId(+req.params.loyaltyTaskId);

  if (!task)
    throw new BadRequestError(
      BadRequestErrorKeys.TaskWasNotFound,
      `Task with id ${req.params.loyaltyTaskId} was not found`,
    );
  const body = req.body as CheckTaskDto;
  try {
    const result = await checkTask(task, body);
    res.send({
      status: 200,
      result,
    });
  } catch (e) {
    next(e);
  }
});
