import { loyaltyProjectModel, questProgressModel } from '../../../db/models';
import { trendingLoyaltyProjectsModel } from '../../../db/models/tradingLoyaltyProjectsModel';
import { getConfig } from '../../config';

const { TRENDING_DATES, TRENDING_TOP_RECORDS } = getConfig();

export const updateTrendingLoyaltyProjects = async () => {
  const loyaltyProjects = await loyaltyProjectModel.getAll();
  const now = new Date(Date.now());
  const activeLoyaltyProjects = loyaltyProjects.filter(
    (aLoyaltyProject) => aLoyaltyProject.startAt <= now && now <= aLoyaltyProject.endAt,
  );

  const countOfCompletedRecipientsByProject = await questProgressModel.getCountAndGroupByProjectIds(
    activeLoyaltyProjects.map((alp) => alp.id),
    TRENDING_DATES || 14,
  );

  const trendingProjectIds = countOfCompletedRecipientsByProject
    .sort((a, b) => Number(b.count) - Number(a.count))
    .slice(0, TRENDING_TOP_RECORDS || 14)
    .map((aRecord) => aRecord.questProgress_loyaltyProjectId);

  await trendingLoyaltyProjectsModel.purge();
  await trendingLoyaltyProjectsModel.create(trendingProjectIds);
};
