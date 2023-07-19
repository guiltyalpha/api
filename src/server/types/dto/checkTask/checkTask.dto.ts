import { LoyaltyTaskType } from '../../interfaces/loyalty';

export type CheckTaskDto = CheckTaskAllBridgeTaskBody | CheckTaskDEXLiquidityProviderTaskBody;

interface CheckTaskAllBridgeTaskBody {
  type: LoyaltyTaskType.Bridge;
  wallet: string;
}

interface CheckTaskDEXLiquidityProviderTaskBody {
  type: LoyaltyTaskType.DEXLiquidityProvider;
  wallet: string;
}
