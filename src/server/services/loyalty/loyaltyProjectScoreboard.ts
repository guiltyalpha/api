import { LoyaltyProject, QuestProgress } from '../../../db/entity';
import { loyaltyProjectModel } from '../../../db/models/loyaltyProjectModel';
import { questProgressModel } from '../../../db/models/questProgressModel';
import { LoyaltyProjectsScoreboardResponse, RewardType } from '../../types/interfaces/loyalty';
import { IPaginationQuery } from '../../types/interfaces/common/common.types';

export const getLoyaltyProjectsScoreboard = async (
  linkTitle: string,
  investorId: number | undefined,
  page: number,
  pageSize: number,
  type: RewardType,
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
    type,
  );

  return response;
};

export const getLoyaltyProjectsScoreboardByProject = async (
  loyaltyProject: LoyaltyProject,
  investorId: number | undefined,
  { usePagination, pageSize, page }: IPaginationQuery,
  type: RewardType,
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
  };

  questProgresses.results.forEach((aProgressRecord, index) => {
    if (type === 'luckyDraw' && loyaltyProject.body.luckyDrawRewards.minTokenAmount >= aProgressRecord.earnedPoints) {
      response.scoreboard.push({
        id: aProgressRecord.id,
        place: index + 1,
        wallet:
          aProgressRecord.investor.username ||
          (aProgressRecord.investor.wallet
            ? walletShortener(aProgressRecord.investor.wallet)
            : `default_${aProgressRecord.investor.id}`),
        earnedPoints: aProgressRecord.earnedPoints,
      });
    } else {
      response.scoreboard.push({
        id: aProgressRecord.id,
        place: index + 1,
        wallet:
          aProgressRecord.investor.username ||
          (aProgressRecord.investor.wallet
            ? walletShortener(aProgressRecord.investor.wallet)
            : `default_${aProgressRecord.investor.id}`),
        earnedPoints: aProgressRecord.earnedPoints,
      });
    }
  });

  if (investorId) {
    const investorProgress = questProgresses.results.find((progress) => progress.investorId === investorId);
    if (investorProgress) {
      response.userInfo = {
        wallet:
          investorProgress.investor.username ||
          (investorProgress.investor.wallet
            ? walletShortener(investorProgress.investor.wallet)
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
