import { In, getManager } from 'typeorm';
import { loyaltyRewardModel } from '../../db/models/loyaltyRewardModel';
import { LoyaltyReward } from '../../db/entity';
import { generateGetQuests } from '../../db/queries/getAllQuestsByInvestor';
import { getClaimingStatus } from './blockchain/reward/alphaTreasury';
import { RequestLogger } from './logger';
import { LoyaltyProjectFilterOptions } from '../../db/types/interfaces/loyalty';
import { experienceProgressModel } from '../../db/models/experienceProgress.model';
const logger = new RequestLogger();

export const getRewardsByInvestor = async (
  investorId: number,
  filterOptions: LoyaltyProjectFilterOptions,
  isClaimed: string | undefined,
): Promise<any> => {
  const investorQuests = await getQuestsByInvestor(investorId, filterOptions);
  const investorQuestIds = investorQuests.filter((quest) => quest.isWinner).map((quest) => quest.id);
  const investorRewards = await loyaltyRewardModel.getByConditionsWithRelations(
    {
      loyaltyProjectId: In(investorQuestIds),
    },
    ['contract', 'loyaltyProject'],
  );

  let rewards: (LoyaltyReward & { isClaimed: boolean })[] = [];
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

  if (isClaimed === 'true' || isClaimed === 'false') {
    const isClaimedBool = isClaimed === 'true';
    rewards = rewards.filter((reward) => reward.isClaimed === isClaimedBool);
  }

  return rewards;
};

export const getQuestsByInvestor = async (
  investorId: number,
  filterOptions: LoyaltyProjectFilterOptions,
  projetType = 'scoreboard,guaranteed,luckydraw',
): Promise<any> => {
  const status = filterOptions.status.map((value) => `'${value}'`).join(',') || `'expired','participating','win'`;
  const rewardTypes = filterOptions.reward.map((value) => `'${value}'`).join(',') || `'nft','token','whitelist','aq'`;
  const search = filterOptions.search;
  const visible = filterOptions.visible;
  const projectType = projetType.split(',');

  const manager = getManager();
  const loyaltyProjectWins = await manager.query(generateGetQuests(rewardTypes, status, search, visible), [investorId]);

  const quests: Array<object> = [];
  for (let i = 0; i < loyaltyProjectWins.length; i++) {
    const currElem = loyaltyProjectWins[i];
    if (!projectType.includes(currElem.projectType.toLocaleLowerCase())) {
      continue;
    }

    currElem.isWinner =
      currElem.isWinner || // lucky draw check
      currElem.threshold <= currElem.earnedPoints || // guaranteed check
      (currElem.startPlace <= currElem.place && currElem.endPlace >= currElem.place); // scoreboard check

    quests.push(currElem);
  }

  return quests;
};

export const getExperienceHistory = async ({
  investorId,
  page = 1,
  perPage = 6,
}: {
  investorId: number;
  page?: number;
  perPage?: number;
}) => {
  const skip = (page - 1) * perPage;

  const data = await experienceProgressModel.findByParams({
    params: { investorId },
    relations: ['experienceTask'],
    take: perPage,
    skip,
  });

  return {
    data,
    totalCount: await experienceProgressModel.getCountByParams({ investorId }),
  };
};
