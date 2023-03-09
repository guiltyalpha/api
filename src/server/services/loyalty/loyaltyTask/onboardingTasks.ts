import { isOnboardingTask } from './index';
import { investorModel } from '../../../../db/models';
import { loyaltyProjectModel } from '../../../../db/models/loyaltyProjectModel';
import { mappingLoyaltyTasks } from '../loyaltyProject';
import { questProgressModel } from '../../../../db/models/questProgressModel';

const dateForNewOnboardingProject = new Date('2023-03-01');

export const getOnboardingTasks = async (investorId: number | undefined, language: string | undefined) => {
  const investor = await investorModel.getByInvestorId(investorId);
  const loyaltyProject =
    new Date() >= dateForNewOnboardingProject
      ? await loyaltyProjectModel.getByLinkTitle('alphaguilty-campaign')
      : await loyaltyProjectModel.getByLinkTitle('alphaguilty');
  const actualOnboardingLoyaltyTasks = loyaltyProject.loyaltyTasks?.filter((aTask) => isOnboardingTask(aTask)) || [];

  if (!investor) {
    const onboardingTasks = await mappingLoyaltyTasks(actualOnboardingLoyaltyTasks, undefined, undefined, language);
    return onboardingTasks;
  }

  const questProgressByInvestor = await questProgressModel.getByInvestorIdAndProjectIdWithRelations(
    investor.id,
    loyaltyProject.id,
    ['questCompletedTasks'],
  );

  const onboardingTasks = await mappingLoyaltyTasks(
    actualOnboardingLoyaltyTasks,
    questProgressByInvestor,
    investor.id,
    language,
  );
  return onboardingTasks;
};
