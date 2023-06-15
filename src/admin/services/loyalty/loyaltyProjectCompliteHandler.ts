import { loyaltyProjectModel } from '../../../db/models';

export const handleCompletedLoyaltyProjects = async () => {
  await makeCompleted();
};

const makeCompleted = async () => {
  const loyaltyProjects = await loyaltyProjectModel.getCompleted();
  if (loyaltyProjects.length > 0) {
    for (const loyaltyProject of loyaltyProjects) {
      loyaltyProject.completed = true;
      await loyaltyProjectModel.update(loyaltyProject);
    }
  }
};
