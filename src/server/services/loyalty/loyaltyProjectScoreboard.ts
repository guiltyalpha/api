import { LoyaltyProject } from '../../../db/entity';
import { loyaltyProjectModel } from '../../../db/models/loyaltyProjectModel';
import { questProgressModel } from '../../../db/models/questProgressModel';
import { LoyaltyProjectsScoreboardResponse, QuestType } from '../../types/interfaces/loyalty';
import { IPaginationQuery } from '../../types/interfaces/common/common.types';
import { computeLuckyDrawStatus } from './luckyDraw.service';

export const getLoyaltyProjectsScoreboard = async (
  linkTitle: string,
  investorId: number | undefined,
  page: number,
  pageSize: number,
): Promise<LoyaltyProjectsScoreboardResponse> => {
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(linkTitle);

  const response: LoyaltyProjectsScoreboardResponse = await getLoyaltyProjectsScoreboardByProject(
    loyaltyProject,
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
  loyaltyProject: LoyaltyProject,
  investorId: number | undefined,
  { usePagination, pageSize, page }: IPaginationQuery,
): Promise<LoyaltyProjectsScoreboardResponse> => {
  const questProgresses = await questProgressModel.getByProjectIdWithInvestorAndOrderWithPagination(
    loyaltyProject.id,
    page as number,
    pageSize as number,
    usePagination,
  );
  const response: LoyaltyProjectsScoreboardResponse = {
    scoreboard: [],
    page: page as number,
    pageSize: pageSize as number,
    total: questProgresses.total,
    luckyDrawWinnersCount:
      loyaltyProject.projectType === QuestType.LuckyDraw
        ? loyaltyProject.body.luckyDrawRewards.eligibleUsersCount
        : undefined,
  };

  await Promise.all(
    questProgresses.results.map(async (aProgressRecord, index) => {
      if (loyaltyProject.projectType === QuestType.LuckyDraw) {
        response.scoreboard.push({
          id: aProgressRecord.id,
          place: index + 1,
          wallet:
            aProgressRecord.investor.username ||
            (aProgressRecord.investor.walletUser?.address
              ? walletShortener(aProgressRecord.investor.walletUser.address)
              : `default_${aProgressRecord.investor.id}`),
          earnedPoints: aProgressRecord.earnedPoints,
          status: await computeLuckyDrawStatus(loyaltyProject, aProgressRecord, aProgressRecord.investorId),
        });
      } else {
        response.scoreboard.push({
          id: aProgressRecord.id,
          place: index + 1,
          wallet:
            aProgressRecord.investor.username ||
            (aProgressRecord.investor.walletUser?.address
              ? walletShortener(aProgressRecord.investor.walletUser.address)
              : `default_${aProgressRecord.investor.id}`),
          earnedPoints: aProgressRecord.earnedPoints,
        });
      }
    }),
  );

  if (investorId) {
    const investorProgress = questProgresses.results.find((progress) => progress.investorId === investorId);
    if (investorProgress) {
      response.userInfo = {
        wallet:
          investorProgress.investor.username ||
          (investorProgress.investor.walletUser?.address
            ? walletShortener(investorProgress.investor.walletUser.address)
            : `default_${investorProgress.investor.id}`),
        earnedPoints: investorProgress?.earnedPoints || 0,
      };
      response.userInfo.place =
        response.scoreboard.find((investor) => investor.wallet === response.userInfo?.wallet)?.place || 0;
    }
  }

  return response;
};

const walletShortener = (wallet: string | undefined) =>
  wallet ? `${wallet.slice(0, 4)}...${wallet.slice(-4)}` : 'empty';

// const getProjectTasksCount = (loyaltyProject: LoyaltyProject) => {
//   return loyaltyProject.loyaltyTasks?.length || 0;
// };
