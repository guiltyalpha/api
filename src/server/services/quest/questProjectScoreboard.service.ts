import { IPaginationQuery } from '../../types/interfaces/common/common.types';
import { questProjectModel, QuestProjectModel } from '../../../db/models/v2/questProjectModel.model';
import { QuestProjectEntity } from '../../../db/entity/v2/QuestProject.entity';
import { questProgressModel } from '../../../db/models/v2/questProgress.model';
import { LoyaltyProjectsScoreboardResponse } from '../../types/interfaces/loyalty';

class QuestProjectScoreboardService {
  constructor(private questProjectModel: QuestProjectModel) {}
  public async getQuestProjectsScoreboard(
    linkTitle: string,
    investorId: number | undefined,
    page: number,
    pageSize: number,
  ): Promise<LoyaltyProjectsScoreboardResponse> {
    const QuestProject = await this.questProjectModel.getByLinkTitle(linkTitle);

    return this.getQuestProjectsScoreboardByProject(QuestProject, investorId, {
      usePagination: true,
      page,
      pageSize,
    });
  }

  public async getQuestProjectsScoreboardByProject(
    QuestProject: QuestProjectEntity,
    investorId: number | undefined,
    { usePagination, pageSize, page }: IPaginationQuery,
  ): Promise<LoyaltyProjectsScoreboardResponse> {
    const questProgresses = await questProgressModel.getByProjectIdWithUserAndOrderWithPagination(
      QuestProject.id,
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
      response.scoreboard.push({
        id: aProgressRecord.id,
        place: index + 1,
        wallet:
          aProgressRecord.user.username ||
          (aProgressRecord.user.wallet
            ? this.walletShortener(aProgressRecord.user.wallet)
            : `default_${aProgressRecord.user.id}`),
        earnedPoints: aProgressRecord.earnedPoints,
      });
    });

    if (investorId) {
      const investorProgress = questProgresses.results.find((progress) => progress.userId === investorId);

      if (investorProgress) {
        response.userInfo = {
          wallet:
            investorProgress.user.username ||
            (investorProgress.user.wallet
              ? this.walletShortener(investorProgress.user.wallet)
              : `default_${investorProgress.user.id}`),
          earnedPoints: investorProgress?.earnedPoints || 0,
        };
        response.userInfo.place =
          response.scoreboard.find((investor) => investor.wallet === response.userInfo?.wallet)?.place || 0;
      }
    }

    return response;
  }

  private walletShortener(wallet: string | undefined): string {
    return wallet ? `${wallet.slice(0, 4)}...${wallet.slice(-4)}` : 'empty';
  }
}

export const questProjectScoreboardService = new QuestProjectScoreboardService(questProjectModel);
