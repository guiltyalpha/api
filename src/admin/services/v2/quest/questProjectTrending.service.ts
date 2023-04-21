import { getConfig } from '../../../config';
import { questProgressModel } from '../../../../db/models/v2/questProgress.model';
import { trendingLoyaltyProjectsModel } from '../../../../db/models/tradingLoyaltyProjectsModel';
import { questProjectModel } from '../../../../db/models/v2/questProjectModel.model';

const { TRENDING_DATES, TRENDING_TOP_RECORDS } = getConfig();

export const updateTrendingQuestProjects = async () => {
  const loyaltyProjects = await questProjectModel.getAll();
  const now = new Date();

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
