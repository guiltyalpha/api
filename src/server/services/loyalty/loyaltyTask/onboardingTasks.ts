import { isOnboardingTask } from './index';
import { investorModel } from '../../../../db/models';
import { loyaltyProjectModel } from '../../../../db/models/loyaltyProjectModel';
import { mappingLoyaltyTasks } from '../loyaltyProject';
import { questProgressModel } from '../../../../db/models/questProgressModel';

export const getOnboardingTasks = async (investorId: number | undefined, language: string | undefined) => {
  const investor = await investorModel.getByInvestorId(investorId);
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitle('alphaguilty-onboarding');
  const actualOnboardingLoyaltyTasks = loyaltyProject.loyaltyTasks?.filter((aTask) => isOnboardingTask(aTask)) || [];

  if (!investor) {
    return await mappingLoyaltyTasks(actualOnboardingLoyaltyTasks, undefined, undefined, undefined, language);
  }

  const questProgressByInvestor = await questProgressModel.getByInvestorIdAndProjectIdWithRelations(
    investor.id,
    loyaltyProject.id,
    [],
  );

  return await mappingLoyaltyTasks(
    actualOnboardingLoyaltyTasks,
    questProgressByInvestor,
    investor.id,
    undefined,
    language,
  );
};
