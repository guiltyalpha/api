import { LoyaltyProjectsScoreboardResponse } from '../../../db/types/interfaces/loyalty';
import { IPaginationQuery } from '../../../db/types/interfaces/common/common.types';
import { taskProgressModel } from '../../../db/models';

export const getLoyaltyProjectsScoreboard = async (
  linkTitle: string,
  investorId: number | undefined,
  page: number,
  pageSize: number,
): Promise<LoyaltyProjectsScoreboardResponse> => {
  const response: LoyaltyProjectsScoreboardResponse = await getLoyaltyProjectsScoreboardByProject(
    linkTitle,
    investorId,
    {
      usePagination: true,
      page,
      pageSize,
    },
  );

  return response;
};

export const getLoyaltyProjectsScoreboardByProject = async (
  linkTitle: string,
  investorId: number | undefined,
  { usePagination, pageSize, page }: IPaginationQuery,
): Promise<LoyaltyProjectsScoreboardResponse> => {
  const scoreboardData = await taskProgressModel.getScoreboard(
    linkTitle,
    investorId,
    page as number,
    pageSize as number,
    usePagination,
  );

  const response: LoyaltyProjectsScoreboardResponse = {
    scoreboard: scoreboardData?.scoreboard || [],
    page: page as number,
    pageSize: pageSize as number,
    total: scoreboardData?.total || 0,
    luckyDrawWinnersCount: scoreboardData?.luckyDrawWinnersCount || 0,
    eligibleUsersCount: scoreboardData?.eligibleUsersCount || 0,
  };

  return response;
};
