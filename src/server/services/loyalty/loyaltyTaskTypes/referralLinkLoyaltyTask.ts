import { LoyaltyTask } from '../../../../db/entity';
import { ReferralLinkLoyaltyTaskBody } from '../../../../shared/interfaces/loyalty';

export const isReferralLinkLoyaltyTask = async (loyaltyTask: LoyaltyTask) => {
  const loyaltyBody = loyaltyTask.body as ReferralLinkLoyaltyTaskBody;

  return { status: true, body: loyaltyBody };
};
