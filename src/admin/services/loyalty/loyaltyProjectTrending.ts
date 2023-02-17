import { loyaltyProjectModel, questProgressModel } from '../../../db/models';
import { tradingLoyaltyProjectsModel } from '../../../db/models/tradingLoyaltyProjectsModel';

export const updateTrendingLoyaltyProjects = async () => {
  const loyaltyProjects = await loyaltyProjectModel.getAll();
  const now = new Date(Date.now());
  const activeLoyaltyProjects = loyaltyProjects.filter(
    (aLoyaltyProject) => aLoyaltyProject.startAt <= now && now <= aLoyaltyProject.endAt,
  );

  const countOfCompletedRecipientsByProject = await questProgressModel.getCountAndGroupByProjectIds(
    activeLoyaltyProjects.map((alp) => alp.id),
  );
  console.log(countOfCompletedRecipientsByProject);

  await tradingLoyaltyProjectsModel.purge();
  await tradingLoyaltyProjectsModel.create([]);
};
