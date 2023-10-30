import { In, getManager } from 'typeorm';
import { loyaltyRewardModel } from '../../db/models/loyaltyRewardModel';
import { LoyaltyReward } from '../../db/entity';
import { generateGetQuests } from '../../db/queries/getAllQuestsByInvestor';
import { getClaimingStatus } from './blockchain/reward/alphaTreasury';
import { RequestLogger } from './logger';
import {
  filterBySearchTitle,
  filterCampaign,
  filterFeatured,
  filterPartner,
  filterReward,
  filterStatus,
  filterTrending,
  filterVisible,
  paginate,
  sort,
} from '../../db/helpers/loyaltyProjectFilters';
const logger = new RequestLogger();

export const getRewardsByInvestor = async (investorId: number): Promise<any> => {
  const investorQuests = await getQuestsByInvestor(investorId, []);
  const investorQuestIds = investorQuests.filter((quest) => quest.isWinner).map((quest) => quest.loyaltyProjectId);
  const investorRewards = await loyaltyRewardModel.getByConditionsWithRelations(
    {
      loyaltyProjectId: In(investorQuestIds),
    },
    ['contract'],
  );

  const rewards: (LoyaltyReward & { isClaimed: boolean })[] = [];
  for (let i = 0; i < investorRewards.length; i++) {
    const reward = {
      ...investorRewards[i],
      isClaimed: false,
    };

    try {
      reward.isClaimed = await getClaimingStatus(
        reward.contract.chainId,
        reward.loyaltyProjectId || 0,
        reward.id,
        investorId,
      );
    } catch (err) {
      logger.error(err);
    }

    rewards.push(reward);
  }

  return rewards;
};

export const getQuestsByInvestor = async (investorId: number, filterOptions: any): Promise<any> => {
  const status = filterOptions.status.map((value) => `'${value}'`).join(',');
  const rewardTypes = filterOptions.reward.map((value) => `'${value}'`).join(',');

  const manager = getManager();
  const loyaltyProjectWins = await manager.query(generateGetQuests(rewardTypes, status), []);

  const quests: Array<object> = [];
  for (let i = 0; i < loyaltyProjectWins.length; i++) {
    const currElem = loyaltyProjectWins[i];
    currElem.isWinner =
      currElem.isWinner || // lucky draw check
      currElem.threshold <= currElem.earnedPoints || // guaranteed check
      (currElem.startPlace <= currElem.place && currElem.endPlace >= currElem.place); // scoreboard check

    quests.push(currElem);
  }

  return quests;
};
