import { Router } from 'express';

import { completeLoyaltyTask, getSubTaskOfQuestTask } from '../../services/loyalty/loyaltyTask';
import { authMiddleware } from '../../middlewares/authValidating';
import { parseAuthToken } from '../../helpers';
import { getConfig } from '../../config';
import { getOnboardingTasks } from '../../services/loyalty/loyaltyTask/onboardingTasks';

const { APP_SECRET } = getConfig();
import { Logger } from '../../helpers/dataDogLogger';
import { fileUpload } from '../../middlewares/fileUpload';
import { loyaltyTaskModel } from '../../../db/models/loyaltyTaskModel';
import { BadRequestError, BadRequestErrorKeys } from '../../errors';
import { CheckTaskDto } from '../../../db/types/interfaces/checkTask/checkTask.dto';
import { checkTask } from '../../services/checkTask/checkTask.service';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { addExperienceOnCompleteTask } from '../../services/experience';

const dataDogLogger = new Logger();

export const loyaltyTasks = Router();

loyaltyTasks.get('/loyalty-tasks/onboarding', async (req, res, next) => {
  try {
    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const language = req.header('language');
    const result = await getOnboardingTasks(investorId, language);
    dataDogLogger.info(req, { response: { result } });
    res.send(result);
  } catch (error) {
    next(error);
  }
});

loyaltyTasks.post(
  '/loyalty-tasks/:loyaltyTaskId/completed',
  authMiddleware,
  fileUpload('image').single('imgSrc'),
  async (req, res, next) => {
    try {
      const loyaltyTaskId = Number(req.params.loyaltyTaskId);

      const language = req.header('language');
      if (!loyaltyTaskId) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no loyaltyTaskId');

      const recaptchaToken: string | null = req.body.reCaptchaToken || null;

      delete req.body.reCaptchaToken;

      const body = req.file || req.body;

      const success = await completeLoyaltyTask(
        req['investorId'] as number,
        loyaltyTaskId,
        body,
        language,
        recaptchaToken,
      );

      dataDogLogger.info(req, { success });
      if (success.status && success.loyaltyTask) {
        addExperienceOnCompleteTask(req['investorId'] as number, success.loyaltyTask.loyaltyProjectId as number);
      }
      delete success['loyaltyTask'];

      res.send({ success });
    } catch (error) {
      next(error);
    }
  },
);

loyaltyTasks.post('/loyalty-tasks/:loyaltyTaskId/checkTask', async (req, res, next) => {
  const task = await loyaltyTaskModel.getByLoyaltyTaskId(+req.params.loyaltyTaskId);

  if (!task)
    throw new BadRequestError(
      BadRequestErrorKeys.TaskWasNotFound,
      `Task with id ${req.params.loyaltyTaskId} was not found`,
    );
  try {
    const body = req.body as CheckTaskDto;
    const result = await checkTask(task, body);
    res.send({
      status: 200,
      result,
    });
  } catch (e) {
    dataDogLogger.warn(req, {
      error: e,
    });
    next(e);
  }
});

loyaltyTasks.get('/loyalty-tasks/:loyaltyTaskId/subTasks/:subTaskId', async (req, res, next) => {
  try {
    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const loyaltyTaskId = Number(req.params.loyaltyTaskId);
    const subTaskId = Number(req.params.subTaskId);

    if (!loyaltyTaskId) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no loyaltyTaskId');
    if (!subTaskId && subTaskId !== 0) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no subTaskId');

    const subTask = await getSubTaskOfQuestTask(loyaltyTaskId, subTaskId, investorId);
    dataDogLogger.info(req, { subTask });
    res.send(subTask);
  } catch (error) {
    next(error);
  }
});
