import { LoyaltyTask } from '../../../../db/entity';
import { ReferralLinkLoyaltyTaskBody } from '../../../../shared/interfaces';

export const isReferalLinkLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyBody = loyaltyTask.body as ReferralLinkLoyaltyTaskBody;

  return { status: true, body: loyaltyBody };
};
