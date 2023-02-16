import { LoyaltyProject } from '../../../db/entity';
import { loyaltyProjectModel } from '../../../db/models/loyaltyProjectModel';
import { questProgressModel } from '../../../db/models/questProgressModel';
import { LoyaltyProjectsScoreboardResponse } from '../../../shared/types/interfaces/loyalty';
import { calculateCountOfCompletedTasks } from './loyaltyProject';

export const getLoyaltyProjectsScoreboard = async (
  linkTitle: string,
  investorId: number | undefined,
): Promise<LoyaltyProjectsScoreboardResponse> => {
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(linkTitle);

  const response: LoyaltyProjectsScoreboardResponse = await getLoyaltyProjectsScoreboardByProject(
    loyaltyProject,
    investorId,
  );

  return response;
};

export const getLoyaltyProjectsScoreboardByProject = async (
  loyaltyProject: LoyaltyProject,
  investorId: number | undefined,
): Promise<LoyaltyProjectsScoreboardResponse> => {
  const questProgresses = await questProgressModel.getByProjectIdWithInvestorAndOrder(loyaltyProject.id);

  const response: LoyaltyProjectsScoreboardResponse = {
    scoreboard: [],
  };

  questProgresses.forEach((aProgressRecord, index) => {
    response.scoreboard.push({
      id: aProgressRecord.id,
      place: index + 1,
      wallet:
        aProgressRecord.investor.username ||
        (aProgressRecord.investor.wallet
          ? walletShortener(aProgressRecord.investor.wallet)
          : `default_${aProgressRecord.investor.id}`),
      earnedPoints: aProgressRecord.earnedPoints,
      //projectTasksCount: getProjectTasksCount(loyaltyProject),
      //completedProjectTasksCount: calculateCountOfCompletedTasks(aProgressRecord),
    });
  });

  if (investorId) {
    const investorProgress = questProgresses.find((progress) => progress.investorId === investorId);

    if (investorProgress) {
      response.userInfo = {
        wallet:
          investorProgress.investor.username ||
          (investorProgress.investor.wallet
            ? walletShortener(investorProgress.investor.wallet)
            : `default_${investorProgress.investor.id}`),
        earnedPoints: investorProgress?.earnedPoints || 0,

        //projectTasksCount: getProjectTasksCount(loyaltyProject),
        //completedProjectTasksCount: investorProgress ? calculateCountOfCompletedTasks(investorProgress) : 0,
      };
      response.userInfo.place =
        response.scoreboard.find((investor) => investor.wallet === response.userInfo?.wallet)?.place || 0;
    }
  }

  return response;
};

const walletShortener = (wallet: string | undefined) =>
  wallet ? `${wallet.slice(0, 4)}...${wallet.slice(-4)}` : 'empty';

const getProjectTasksCount = (loyaltyProject: LoyaltyProject) => {
  return loyaltyProject.loyaltyTasks?.length || 0;
};
