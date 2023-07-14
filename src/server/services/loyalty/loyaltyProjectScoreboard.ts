import { LoyaltyProject } from '../../../db/entity';
import { loyaltyProjectModel } from '../../../db/models/loyaltyProjectModel';
import { LoyaltyProjectsScoreboardResponse, QuestType } from '../../types/interfaces/loyalty';
import { IPaginationQuery } from '../../types/interfaces/common/common.types';
import { computeLuckyDrawStatus } from './luckyDraw.service';
import { taskProgressModel } from '../../../db/models';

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
  const taskProgresses = await taskProgressModel.getScoreboard(
    loyaltyProject.id,
    page as number,
    pageSize as number,
    usePagination,
  );

  const response: LoyaltyProjectsScoreboardResponse = {
    scoreboard: [],
    page: page as number,
    pageSize: pageSize as number,
    total: taskProgresses.length,
    luckyDrawWinnersCount:
      loyaltyProject.projectType === QuestType.LuckyDraw
        ? loyaltyProject.body.luckyDrawRewards.eligibleUsersCount
        : undefined,
  };

  await Promise.all(
    investorId
      ? taskProgresses.map(async (taskProgress, index) => {
          await getScoreboardDataFromProgressAndIndex(taskProgress, index, loyaltyProject, response);
          if (taskProgress.investorId === investorId) {
            response.userInfo = {
              wallet:
                taskProgress.investorUsername ||
                (taskProgress.investorAddress
                  ? walletShortener(taskProgress.investorAddress)
                  : `default_${taskProgress.investorId}`),
              earnedPoints: taskProgress?.earnedPoints || 0,
              place: index + 1,
            };
          }
        })
      : taskProgresses.map(async (taskProgress, index) => {
          await getScoreboardDataFromProgressAndIndex(taskProgress, index, loyaltyProject, response);
        }),
  );

  return response;
};

const getScoreboardDataFromProgressAndIndex = async (
  taskProgress: {
    earnedPoints: number;
    investorId: number;
    investorUsername: string;
    investorAddress: string;
  },
  index: number,
  loyaltyProject: LoyaltyProject,
  response: LoyaltyProjectsScoreboardResponse,
) => {
  if (loyaltyProject.projectType === QuestType.LuckyDraw) {
    response.scoreboard.push({
      id: taskProgress.investorId,
      place: index + 1,
      wallet:
        taskProgress.investorUsername ||
        (taskProgress.investorAddress
          ? walletShortener(taskProgress.investorAddress)
          : `default_${taskProgress.investorId}`),
      earnedPoints: taskProgress?.earnedPoints || 0,
      status: await computeLuckyDrawStatus(
        loyaltyProject.endAt,
        loyaltyProject.completed || false,
        loyaltyProject.id,
        loyaltyProject.body,
        taskProgress.earnedPoints,
        taskProgress.investorId,
      ),
    });
  } else if (loyaltyProject.projectType === QuestType.Guaranteed) {
    response.scoreboard.push({
      id: taskProgress.investorId,
      place: index + 1,
      wallet:
        taskProgress.investorUsername ||
        (taskProgress.investorAddress
          ? walletShortener(taskProgress.investorAddress)
          : `default_${taskProgress.investorId}`),
      earnedPoints: taskProgress?.earnedPoints || 0,
      status:
        taskProgress.earnedPoints >= loyaltyProject.body.guaranteedRewards.guaranteedThreshold
          ? 'winner'
          : 'participant',
    });
  } else {
    response.scoreboard.push({
      id: taskProgress.investorId,
      place: index + 1,
      wallet:
        taskProgress.investorUsername ||
        (taskProgress.investorAddress
          ? walletShortener(taskProgress.investorAddress)
          : `default_${taskProgress.investorId}`),
      earnedPoints: taskProgress?.earnedPoints || 0,
    });
  }
};

const walletShortener = (wallet: string | undefined) =>
  wallet ? `${wallet.slice(0, 4)}...${wallet.slice(-4)}` : 'empty';
