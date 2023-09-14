import { LoyaltyTask } from '../../../db/entity';
import { LoyaltyTaskType } from '../../../db/types/interfaces/loyalty';
import { CheckTaskDto } from '../../../db/types/interfaces/checkTask/checkTask.dto';
import { isBridgeLoyaltyTaskLiquidityProvider } from '../loyalty/loyaltyTask/loyaltyTaskTypes/isBridgeLoyaltyTaskLiquidityProvider';
import { isDEXLoyaltyTaskLiquidityProvider } from '../loyalty/loyaltyTask/loyaltyTaskTypes/isDEXLoyaltyTaskLiquidityProvider';
import { BadRequestError, BadRequestErrorKeys } from '../../errors';
import { isGitCoinLoyaltyTask } from '../loyalty/loyaltyTask/loyaltyTaskTypes/isGitCoinLoyaltyTask';

export const checkTask = async (task: LoyaltyTask, body: CheckTaskDto): Promise<boolean> => {
  try {
    switch (body.type) {
      case LoyaltyTaskType.DEXLiquidityProvider:
        return await isDEXLoyaltyTaskLiquidityProvider(body.wallet, task);
      case LoyaltyTaskType.Bridge:
        return !!(await isBridgeLoyaltyTaskLiquidityProvider(body.wallet, task));
      case LoyaltyTaskType.GitCoin:
        return isGitCoinLoyaltyTask(body.wallet, task);
    }
  } catch (e) {
    throw new Error(e);
  }

  throw new BadRequestError(
    BadRequestErrorKeys.NotValidParameter,
    `Task with id ${task.id} doesnt implemented for checking`,
  );
};
