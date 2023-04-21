import { isOnboardingTask } from './index';
import { investorModel } from '../../../../db/models';
import { questProjectModel } from '../../../../db/models/questProjectModel';
import { mappingLoyaltyTasks } from '../loyaltyProject';
import { questProgressModel } from '../../../../db/models/questProgressModel';

const dateForNewOnboardingProject = new Date('2023-03-01');

export const getOnboardingTasks = async (investorId: number | undefined, language: string | undefined) => {
  const investor = await investorModel.getByInvestorId(investorId);
  const loyaltyProject =
    new Date() >= dateForNewOnboardingProject
      ? await questProjectModel.getByLinkTitle('alphaguilty-campaign')
      : await questProjectModel.getByLinkTitle('alphaguilty');
  const actualOnboardingLoyaltyTasks = loyaltyProject.tasks?.filter((aTask) => isOnboardingTask(aTask)) || [];

  if (!investor) {
    return await mappingLoyaltyTasks(actualOnboardingLoyaltyTasks, undefined, undefined, language);
  }

  const questProgressByInvestor = await questProgressModel.getByInvestorIdAndProjectIdWithRelations(
    investor.id,
    loyaltyProject.id,
    ['questCompletedTasks'],
  );

  return await mappingLoyaltyTasks(actualOnboardingLoyaltyTasks, questProgressByInvestor, investor.id, language);
};
