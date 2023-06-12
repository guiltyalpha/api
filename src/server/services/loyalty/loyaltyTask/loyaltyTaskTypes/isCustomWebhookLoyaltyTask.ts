import { LoyaltyTask } from '../../../../../db/entity';

export const isCustomWebhookLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  return true;
};
