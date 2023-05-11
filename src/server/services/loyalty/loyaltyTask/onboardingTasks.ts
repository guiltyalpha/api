import { isOnboardingTask } from './index';
import { investorModel } from '../../../../db/models';
import { loyaltyProjectModel } from '../../../../db/models/loyaltyProjectModel';
import { mappingLoyaltyTasks } from '../loyaltyProject';
import { questProgressModel } from '../../../../db/models/questProgressModel';

const dateForNewOnboardingProject = new Date('2023-05-01');

export const getOnboardingTasks = async (investorId: number | undefined, language: string | undefined) => {
  const investor = await investorModel.getByInvestorId(investorId);
  const loyaltyProject =
    new Date() >= dateForNewOnboardingProject
      ? await loyaltyProjectModel.getByLinkTitle('alphaguilty-campaign-3')
      : await loyaltyProjectModel.getByLinkTitle('alphaguilty-campaign');
  const actualOnboardingLoyaltyTasks = loyaltyProject.loyaltyTasks?.filter((aTask) => isOnboardingTask(aTask)) || [];

  if (!investor) {
    return await mappingLoyaltyTasks(actualOnboardingLoyaltyTasks, undefined, undefined, undefined, language);
  }

  const questProgressByInvestor = await questProgressModel.getByInvestorIdAndProjectIdWithRelations(
    investor.id,
    loyaltyProject.id,
    ['questCompletedTasks'],
  );

  return await mappingLoyaltyTasks(
    actualOnboardingLoyaltyTasks,
    questProgressByInvestor,
    investor.id,
    undefined,
    language,
  );
};
